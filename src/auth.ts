export type AuthUser = {
  id: string;
  name: string;
  role: string;
  email: string;
};

type Session = {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  user: any;
};

const SUPABASE_URL = 'https://tgleohmsmwqlvndxfykv.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_vOM4373bRXKYAnUeEdTIDA_5gDXE98F';
const EMAIL_DOMAIN = 'players.honk-archive.local';
const SESSION_KEY = 'honk_archive_sb_session';

function emailFor(name: string) {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 32);
  return `${slug || 'user'}@${EMAIL_DOMAIN}`;
}

function headers(token?: string): HeadersInit {
  const h: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function parseJson(res: Response) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { message: text || res.statusText };
  }
}

function mapUser(u: any, fallbackName?: string): AuthUser {
  const meta = u?.user_metadata || {};
  return {
    id: u?.id || '',
    name: meta.display_name || meta.name || fallbackName || (u?.email ? String(u.email).split('@')[0] : 'Клоун'),
    role: meta.role || 'Ассистент',
    email: u?.email || '',
  };
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveSession(session: Session | null) {
  if (!session) localStorage.removeItem(SESSION_KEY);
  else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

async function request(path: string, init: RequestInit) {
  const res = await fetch(`${SUPABASE_URL}${path}`, init);
  const data = await parseJson(res);
  if (!res.ok) {
    const msg =
      data?.msg ||
      data?.error_description ||
      data?.error?.message ||
      data?.message ||
      (typeof data?.error === 'string' ? data.error : '') ||
      'Ошибка запроса';
    throw new Error(msg);
  }
  return data;
}

function pickErrorMessage(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err || 'Ошибка');
  const low = msg.toLowerCase();
  if (low.includes('invalid login credentials')) return 'Неверный позывной или код доступа.';
  if (low.includes('user already registered') || low.includes('already been registered') || low.includes('already exists')) return 'Такой позывной уже зарегистрирован. Попробуй войти.';
  if (low.includes('password should be at least')) return 'Код доступа слишком короткий (минимум 6 символов).';
  if (low.includes('email not confirmed')) return 'Аккаунт создан, но email не подтверждён. В Supabase нужно выключить подтверждение email (Auth > Providers > Email > Confirm email).';
  if (low.includes('signup is disabled')) return 'Регистрация отключена в Supabase.';
  if (low.includes('rate limit') || low.includes('too many requests')) return 'Слишком много попыток. Подожди немного и попробуй снова.';
  return msg;
}

export async function signUp(name: string, password: string, role: string): Promise<{ user: AuthUser | null; needsEmailConfirm: boolean }> {
  const email = emailFor(name);
  try {
    const data = await request('/auth/v1/signup', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        email,
        password,
        data: { display_name: name, role },
      }),
    });

    // Supabase may return session=null when email confirmation is enabled.
    const session: Session | null = data?.session
      ? {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at,
          user: data.session.user || data.user,
        }
      : data?.access_token
        ? {
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            expires_at: data.expires_at,
            user: data.user,
          }
        : null;

    if (session?.access_token) {
      saveSession(session);
      return { user: mapUser(session.user, name), needsEmailConfirm: false };
    }

    // No session: either email confirmation required or identity already exists.
    if (data?.user && !data?.session) {
      // If identities array is empty, user already existed (Supabase behavior)
      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error('User already registered');
      }
      return { user: null, needsEmailConfirm: true };
    }

    return { user: null, needsEmailConfirm: true };
  } catch (err) {
    throw new Error(pickErrorMessage(err));
  }
}

export async function signIn(name: string, password: string): Promise<AuthUser> {
  const email = emailFor(name);
  try {
    const data = await request('/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ email, password }),
    });
    const session: Session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at,
      user: data.user,
    };
    saveSession(session);
    return mapUser(data.user, name);
  } catch (err) {
    throw new Error(pickErrorMessage(err));
  }
}

export async function signOut(): Promise<void> {
  const session = loadSession();
  try {
    if (session?.access_token) {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: headers(session.access_token),
      });
    }
  } catch {
    // ignore network/logout errors, local session will be cleared anyway
  } finally {
    saveSession(null);
  }
}

export async function restoreSession(): Promise<AuthUser | null> {
  const session = loadSession();
  if (!session?.access_token) return null;

  // Try current access token
  try {
    const user = await request('/auth/v1/user', {
      method: 'GET',
      headers: headers(session.access_token),
    });
    return mapUser(user);
  } catch {
    // try refresh
  }

  if (!session.refresh_token) {
    saveSession(null);
    return null;
  }

  try {
    const data = await request('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    const next: Session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at,
      user: data.user,
    };
    saveSession(next);
    return mapUser(data.user);
  } catch {
    saveSession(null);
    return null;
  }
}
