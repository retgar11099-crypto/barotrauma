import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { restoreSession, signIn, signOut, signUp } from './auth';
import type { AuthUser } from './auth';

type Page = 'home' | 'encyclopedia' | 'cult';
type Section = 'roles' | 'bestiary';
type AuthMode = 'login' | 'register';

type Entry = {
  id: string;
  name: string;
  latin: string;
  image: string;
  label: string;
  description: string;
  quote: string;
  duties: string[];
  stats: { name: string; value: number; display: string }[];
  notes: string[];
};

const roles: Entry[] = [
  {
    id: 'captain',
    name: 'Капитан',
    latin: 'Командование / Навигация',
    image: `${import.meta.env.BASE_URL}images/screenshot-2.jpg`,
    label: 'КЛАСС ЭКИПАЖА',
    description:
      'Мозг и воля экипажа. Управляет субмариной, принимает стратегические решения и несёт полную ответственность за выживание. Без грамотного капитана любая вылазка превращается в катастрофу.',
    quote: 'Я веду вас в темноту. Ваша задача — вернуться из неё.',
    duties: ['Управление рулём и двигателем', 'Навигация по батиметрической карте', 'Командование турелями и торпедами', 'Работа с сонаром', 'Координация экипажа'],
    stats: [
      { name: 'Сложность', value: 68, display: '68' },
      { name: 'Значимость', value: 100, display: '100' },
      { name: 'Боеспособность', value: 35, display: '35' },
      { name: 'Навигация', value: 96, display: '96' },
    ],
    notes: ['Держи карту открытой постоянно — сюрпризы не прощают', 'Следи за глубиной: корпус не резиновый', 'При атаке Молоха — полный назад, уходи в расщелины', 'Доверяй инженеру, но дублируй контроль реактора'],
  },
  {
    id: 'engineer',
    name: 'Инженер',
    latin: 'Энергосистема / Реактор',
    image: `${import.meta.env.BASE_URL}images/screenshot-4.jpg`,
    label: 'КЛАСС ЭКИПАЖА',
    description:
      'Хранитель электрического сердца лодки. Инженер поддерживает реактор, распределительные коробки и энергосеть в рабочем состоянии даже под огнём.',
    quote: 'Если свет погас — считай секунды, я уже бегу.',
    duties: ['Контроль ядерного реактора', 'Ремонт электросистем', 'Настройка распределительных коробок', 'Изготовление оборудования', 'Борьба с перегрузками сети'],
    stats: [
      { name: 'Сложность', value: 82, display: '82' },
      { name: 'Значимость', value: 90, display: '90' },
      { name: 'Боеспособность', value: 42, display: '42' },
      { name: 'Электрика', value: 100, display: '100' },
    ],
    notes: ['Держи топливный стержень в безопасном диапазоне', 'Не чини затопленный щит без защитного костюма', 'Запасные предохранители храни рядом с реактором', 'Проверяй сеть после каждого столкновения'],
  },
  {
    id: 'security',
    name: 'Офицер безопасности',
    latin: 'Защита / Вооружение',
    image: `${import.meta.env.BASE_URL}images/screenshot-7.jpg`,
    label: 'КЛАСС ЭКИПАЖА',
    description:
      'Главная огневая сила экипажа. Офицер безопасности защищает субмарину от внешних угроз, подавляет вторжения и следит за порядком на борту.',
    quote: 'Сначала предупреждение. Потом — очередь.',
    duties: ['Защита экипажа и отсеков', 'Управление корабельными турелями', 'Контроль оружейной', 'Сопровождение водолазов', 'Задержание диверсантов'],
    stats: [
      { name: 'Сложность', value: 61, display: '61' },
      { name: 'Значимость', value: 78, display: '78' },
      { name: 'Боеспособность', value: 100, display: '100' },
      { name: 'Оружие', value: 96, display: '96' },
    ],
    notes: ['Проверяй боезапас до выхода со станции', 'Не стреляй сквозь реакторный отсек', 'Носи запасной кислородный баллон', 'Закрывай оружейную после тревоги'],
  },
  {
    id: 'doctor',
    name: 'Врач',
    latin: 'Медицина / Ксенология',
    image: `${import.meta.env.BASE_URL}images/screenshot-6.jpg`,
    label: 'КЛАСС ЭКИПАЖА',
    description:
      'Последняя граница между ранением и смертью. Врач диагностирует травмы, лечит инфекции и следит, чтобы лекарство не оказалось опаснее болезни.',
    quote: 'Не двигайся. И постарайся не истечь кровью на мои записи.',
    duties: ['Диагностика повреждений', 'Первая помощь и хирургия', 'Лечение отравлений', 'Контроль медикаментов', 'Изучение инопланетных организмов'],
    stats: [
      { name: 'Сложность', value: 74, display: '74' },
      { name: 'Значимость', value: 92, display: '92' },
      { name: 'Боеспособность', value: 28, display: '28' },
      { name: 'Медицина', value: 100, display: '100' },
    ],
    notes: ['Сначала останови кровотечение, потом лечи переломы', 'Подписывай токсичные препараты', 'Держи морфин под контролем', 'При заражении изолируй пациента'],
  },
  {
    id: 'mechanic',
    name: 'Механик',
    latin: 'Корпус / Механизмы',
    image: `${import.meta.env.BASE_URL}images/screenshot-3.jpg`,
    label: 'КЛАСС ЭКИПАЖА',
    description:
      'Специалист по корпусу и механизмам субмарины. Пока остальные смотрят на сонар, механик удерживает океан снаружи, а воздух — внутри.',
    quote: 'Любую течь можно закрыть. Вопрос лишь в том, успеем ли.',
    duties: ['Ремонт корпуса и пробоин', 'Обслуживание насосов', 'Починка механических устройств', 'Изготовление инструментов', 'Разбор затонувших объектов'],
    stats: [
      { name: 'Сложность', value: 58, display: '58' },
      { name: 'Значимость', value: 91, display: '91' },
      { name: 'Боеспособность', value: 47, display: '47' },
      { name: 'Механика', value: 100, display: '100' },
    ],
    notes: ['Сваривай пробоины от краёв к центру', 'Сначала запусти насос, потом открывай люк', 'Всегда носи ключ и сварочный аппарат', 'Следи за давлением в затопленном отсеке'],
  },
  {
    id: 'assistant',
    name: 'Ассистент',
    latin: 'Поддержка / Универсал',
    image: `${import.meta.env.BASE_URL}images/screenshot-8.jpg`,
    label: 'КЛАСС ЭКИПАЖА',
    description:
      'Новичок без узкой специализации, готовый взяться за любую работу. Ассистент помогает опытным членам экипажа и быстрее других осваивает новые навыки.',
    quote: 'Скажите, куда бежать. И что по дороге не трогать.',
    duties: ['Помощь всем специалистам', 'Перенос припасов', 'Ремонт простых устройств', 'Уборка и организация склада', 'Освоение новой специализации'],
    stats: [
      { name: 'Сложность', value: 38, display: '38' },
      { name: 'Значимость', value: 55, display: '55' },
      { name: 'Боеспособность', value: 34, display: '34' },
      { name: 'Обучаемость', value: 100, display: '100' },
    ],
    notes: ['Слушай приказы и уточняй непонятное', 'Не носи все инструменты одновременно', 'Держись рядом со специалистом', 'Отмечай опасные отсеки на карте'],
  },
];

type CreatureRecord = {
  id: string;
  name: string;
  original: string;
  threat: number;
  speed: number;
  summary: string;
};

const creatureCatalog: CreatureRecord[] = [
  { id: 'ashacle', name: 'Ашакл', original: 'Ashacle', threat: 8, speed: 28, summary: 'Мелкая мирная рыба из экосистемы Европы. Сама по себе почти не представляет угрозы.' },
  { id: 'black-moloch', name: 'Чёрный молох', original: 'Black Moloch', threat: 96, speed: 48, summary: 'Редкая и значительно более агрессивная разновидность молоха с усиленной защитой ядра.' },
  { id: 'bone-thresher', name: 'Костяная акула', original: 'Bone Thresher', threat: 82, speed: 76, summary: 'Крупный бронированный хищник, способный быстро сократить дистанцию и разорвать корпус.' },
  { id: 'charybdis', name: 'Харибда', original: 'Charybdis', threat: 100, speed: 72, summary: 'Один из крупнейших хищников Бездны. Атакует субмарины чудовищной пастью и не отступает.' },
  { id: 'crawler', name: 'Ползун', original: 'Crawler', threat: 42, speed: 76, summary: 'Распространённый стайный хищник. Особенно опасен для водолазов и повреждённых отсеков.' },
  { id: 'crawler-broodmother', name: 'Матка ползунов', original: 'Crawler Broodmother', threat: 81, speed: 58, summary: 'Огромная взрослая особь, защищающая потомство и выпускающая молодых ползунов.' },
  { id: 'crawler-hatchling', name: 'Детёныш ползуна', original: 'Crawler Hatchling', threat: 22, speed: 68, summary: 'Молодая быстрая особь. Слаба поодиночке, но почти всегда встречается группой.' },
  { id: 'endworm', name: 'Эндворм', original: 'Endworm', threat: 100, speed: 92, summary: 'Исполин Бездны, покрытый броневыми пластинами. Главные уязвимости — пасть и повреждённая броня.' },
  { id: 'fractal-guardian', name: 'Фрактальный страж', original: 'Fractal Guardian', threat: 66, speed: 61, summary: 'Древний механизм руин, запрограммированный уничтожать нарушителей внутри комплекса.' },
  { id: 'giant-spineling', name: 'Гигантский иглоспин', original: 'Giant Spineling', threat: 78, speed: 88, summary: 'Увеличенная разновидность иглоспина, выпускающая тяжёлые костяные шипы с большой дистанции.' },
  { id: 'golden-hammerhead', name: 'Золотой молотоглав', original: 'Golden Hammerhead', threat: 73, speed: 74, summary: 'Редкая разновидность молотоглава. Более живучая и опасная, чем обычная особь.' },
  { id: 'hammerhead', name: 'Молотоглав', original: 'Hammerhead', threat: 62, speed: 73, summary: 'Территориальное существо, использующее массивную голову для тарана корпуса субмарины.' },
  { id: 'hammerhead-matriarch', name: 'Матриарх молотоглавов', original: 'Hammerhead Matriarch', threat: 87, speed: 54, summary: 'Крупная материнская особь. Становится крайне агрессивной при угрозе потомству.' },
  { id: 'hammerhead-spawn', name: 'Молодь молотоглава', original: 'Hammerhead Spawn', threat: 16, speed: 41, summary: 'Маленькая личиночная форма молотоглава. Обычно держится рядом с матриархом.' },
  { id: 'husk', name: 'Хаск', original: 'Husk', threat: 57, speed: 47, summary: 'Человек на поздней стадии заражения Velonaceps Calyx. Не нуждается в кислороде и нападает на экипаж.' },
  { id: 'husk-chimera', name: 'Хаск-химера', original: 'Husk Chimera', threat: 85, speed: 64, summary: 'Тяжёлая мутировавшая форма инфекции с высокой живучестью и мощными конечностями.' },
  { id: 'husk-prowler', name: 'Хаск-бродяга', original: 'Husk Prowler', threat: 74, speed: 78, summary: 'Быстрый заражённый хищник, приспособленный к преследованию жертвы в воде и коридорах.' },
  { id: 'husked-crawler', name: 'Заражённый ползун', original: 'Husked Crawler', threat: 59, speed: 72, summary: 'Ползун, заражённый паразитом хаска. Агрессивнее и устойчивее обычной особи.' },
  { id: 'husked-human', name: 'Заражённый человек', original: 'Husked Human', threat: 51, speed: 44, summary: 'Бывший член экипажа, полностью подчинённый паразиту. Может свободно перемещаться под водой.' },
  { id: 'latcher', name: 'Латчер', original: 'Latcher', threat: 98, speed: 67, summary: 'Глубинный гигант с длинными хватательными конечностями и разрушительной атакой из засады.' },
  { id: 'leucocyte', name: 'Лейкоцит', original: 'Leucocyte', threat: 37, speed: 52, summary: 'Клеточное защитное существо таламуса. Атакует всё, что проникает в заражённое судно.' },
  { id: 'moloch', name: 'Молох', original: 'Moloch', threat: 90, speed: 44, summary: 'Массивное существо с почти непробиваемой оболочкой, реагирующее на шум активного сонара.' },
  { id: 'moloch-baby', name: 'Детёныш молоха', original: 'Moloch Baby', threat: 12, speed: 18, summary: 'Медленная молодая особь, ещё не обладающая бронёй и мощью взрослого молоха.' },
  { id: 'mudraptor', name: 'Грязевой раптор', original: 'Mudraptor', threat: 69, speed: 86, summary: 'Быстрый стайный хищник с панцирем, способный проломить люк и проникнуть на субмарину.' },
  { id: 'mudraptor-hatchling', name: 'Детёныш раптора', original: 'Mudraptor Hatchling', threat: 34, speed: 78, summary: 'Молодой грязевой раптор без полноценного панциря. Быстр и обычно охотится стаей.' },
  { id: 'mudraptor-unarmored', name: 'Раптор без панциря', original: 'Mudraptor Unarmored', threat: 51, speed: 89, summary: 'Разновидность грязевого раптора без броневых пластин: уязвимее, но очень подвижна.' },
  { id: 'mudraptor-veteran', name: 'Раптор-ветеран', original: 'Mudraptor Veteran', threat: 84, speed: 88, summary: 'Матёрая бронированная особь, превосходящая обычного раптора силой и живучестью.' },
  { id: 'pentalith', name: 'Пенталит', original: 'Pentalith', threat: 48, speed: 36, summary: 'Минерализованное существо, встречающееся в глубоководных биомах Европы.' },
  { id: 'scorpion', name: 'Скорпион', original: 'Scorpion', threat: 64, speed: 63, summary: 'Опасное членистоногое с бронированным телом и мощными хватательными конечностями.' },
  { id: 'spineling', name: 'Иглоспин', original: 'Spineling', threat: 47, speed: 82, summary: 'Дальний хищник, выпускающий костяные шипы и старающийся сохранять дистанцию.' },
  { id: 'swarm-feeder', name: 'Роевой кормилец', original: 'Swarm Feeder', threat: 31, speed: 58, summary: 'Небольшой организм, опасный в составе роя и внутри ограниченного пространства.' },
  { id: 'tatterfish', name: 'Таттерфиш', original: 'Tatterfish', threat: 7, speed: 34, summary: 'Небольшая неагрессивная рыба. Представляет скорее пищевой ресурс, чем угрозу.' },
  { id: 'terminal-cell', name: 'Терминальная клетка', original: 'Terminal Cell', threat: 29, speed: 45, summary: 'Малый организм таламуса, выпускаемый для защиты заражённого корабля.' },
  { id: 'thalamus', name: 'Таламус', original: 'Thalamus', threat: 91, speed: 4, summary: 'Паразитический мозг, захвативший затонувшую субмарину и превративший её в живую ловушку.' },
  { id: 'tiger-thresher', name: 'Тигровая акула', original: 'Tiger Thresher', threat: 58, speed: 84, summary: 'Быстрый агрессивный хищник, способный проникать внутрь субмарины через пробоины.' },
  { id: 'tiger-thresher-hatchling', name: 'Детёныш тигровой акулы', original: 'Tiger Thresher Hatchling', threat: 35, speed: 72, summary: 'Молодая разновидность тигровой акулы. Менее живучая, но всё ещё опасная в стае.' },
  { id: 'viperling', name: 'Вайперлинг', original: 'Viperling', threat: 43, speed: 83, summary: 'Стремительный змееподобный хищник, атакующий короткими резкими бросками.' },
  { id: 'watcher', name: 'Наблюдатель', original: 'Watcher', threat: 72, speed: 42, summary: 'Таинственное существо, чей взгляд вызывает психоз и меняет поведение окружающей фауны.' },
];

const monsters: Entry[] = creatureCatalog.map((creature) => ({
  id: creature.id,
  name: creature.name,
  latin: `${creature.original} / Фауна Европы`,
  image: `${import.meta.env.BASE_URL}images/creatures/${creature.id}.webp`,
  label: creature.threat >= 90 ? 'УГРОЗА БЕЗДНЫ' : creature.threat >= 60 ? 'ОПАСНЫЙ ХИЩНИК' : 'ФАУНА ЕВРОПЫ',
  description: creature.summary,
  quote: creature.threat >= 90
    ? 'Контакт не рекомендован. Меняй курс и гаси активный сонар.'
    : creature.threat >= 60
      ? 'Держи оружие заряженным, а переборки — закрытыми.'
      : 'Наблюдай с дистанции и не покидай субмарину без страховки.',
  duties: [
    `Класс угрозы: ${creature.threat >= 90 ? 'критический' : creature.threat >= 60 ? 'высокий' : creature.threat >= 35 ? 'средний' : 'низкий'}`,
    creature.speed >= 75 ? 'Высокая скорость перемещения' : 'Умеренная скорость перемещения',
    creature.threat >= 70 ? 'Способно нанести тяжёлый урон корпусу' : 'Основная угроза направлена на водолазов',
    creature.id.includes('husk') ? 'Связано с инфекцией Velonaceps Calyx' : 'Обнаруживается корабельным сонаром',
    creature.threat >= 80 ? 'Вступать в бой только подготовленному экипажу' : 'Устраняется штатным вооружением',
  ],
  stats: [
    { name: 'Опасность', value: creature.threat, display: String(creature.threat) },
    { name: 'Живучесть', value: Math.min(100, Math.round(creature.threat * .88 + 12)), display: String(Math.min(100, Math.round(creature.threat * .88 + 12))) },
    { name: 'Скорость', value: creature.speed, display: String(creature.speed) },
    { name: 'Редкость', value: Math.max(12, 105 - creature.threat), display: String(Math.max(12, 105 - creature.threat)) },
  ],
  notes: [
    creature.threat >= 80 ? 'Избегай открытой воды и используй рельеф' : 'Проверь боезапас перед выходом наружу',
    creature.speed >= 75 ? 'Не позволяй существу зайти в слепую зону' : 'Держи дистанцию и следи за показаниями сонара',
    creature.id.includes('husk') ? 'После контакта проверь экипаж на инфекцию' : 'Закрой внешние люки до начала контакта',
    creature.threat >= 90 ? 'Приоритет — отход, а не уничтожение цели' : 'Сообщай капитану направление движения цели',
  ],
}));

const news = [
  { tag: 'ОБНОВЛЕНИЕ', date: '14 МАРТА', title: 'Сигнал из Бездны', text: 'Новые маршруты, аномалии и опасные встречи уже отмечены на карте экспедиции.', image: `${import.meta.env.BASE_URL}images/screenshot-3.jpg` },
  { tag: 'СВОДКА', date: '09 МАРТА', title: 'Протокол выживания', text: 'Разбираем пять ошибок, из-за которых экипажи не возвращаются с глубины.', image: `${import.meta.env.BASE_URL}images/screenshot-8.jpg` },
  { tag: 'ЭКСПЕДИЦИЯ', date: '01 МАРТА', title: 'Под ледяной корой', text: 'Архивные кадры с субмарины «Касатка» и отчёт о найденных руинах.', image: `${import.meta.env.BASE_URL}images/screenshot-6.jpg` },
];

function Mark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>;
}

function CultPage({ onEnter }: { onEnter: () => void }) {
  return (
    <main className="cult-page">
      <section className="cult-intro">
        <div className="cult-copy">
          <p className="eyebrow">АРХИВ КУЛЬТА / ЗАПИСЬ 000-H</p>
          <h1>СЛУЖИТЕЛИ<br /><span>ХОНКМАТЕР</span></h1>
          <p>Маска треснула. Грим потёк. Насосы продолжают гудеть. В тесных отсеках Европы клоунский нос — не шутка, а обещание не стать ещё одним безымянным телом в балластной цистерне.</p>
          <button className="primary-button" onClick={onEnter}>ПРИНЯТЬ СИГНАЛ · HONK</button>
        </div>
        <div className="cult-portrait">
          <img src="/images/screenshot-4.jpg" alt="Кадр из Barotrauma: экипаж подлодки" />
          <div className="cracked-mask" aria-hidden="true"><i /><i /><i /><b>HONK</b></div>
          <small>ИЗОБРАЖЕНИЕ ПОВРЕЖДЕНО / КАМЕРА 06</small>
        </div>
      </section>
      <section className="rites">
        <article><span>01</span><h2>МАСКА</h2><p>Трещины не прячут. Их обводят краской. Каждая — отсек, из которого ты выбрался.</p></article>
        <article><span>02</span><h2>ГУДОК</h2><p>Короткий. Длинный. Короткий. Если из темноты отвечают — ты здесь не один.</p></article>
        <article><span>03</span><h2>ЖЕРТВА</h2><p>Последний баллон — раненому. Последний смешок — тому, кто закрывает шлюз с другой стороны.</p></article>
        <article><span>04</span><h2>ХОНКМАТЕР</h2><p>Она не обещает спасения. Она просит продолжать представление, пока корпус ещё держит.</p></article>
      </section>
      <blockquote className="cult-note">«Мы смеёмся не потому, что не страшно.<br />Мы смеёмся, чтобы страх знал: мы ещё дышим.»</blockquote>
    </main>
  );
}

function GameUI() {
  const [reactor, setReactor] = useState(71);
  const [pump, setPump] = useState(true);
  const [signal, setSignal] = useState(false);
  return (
    <main className="game-ui-page">
      <div className="terminal-header"><span>CLN-07 // БОРТОВАЯ СИСТЕМА</span><b>ДАВЛЕНИЕ: КРИТИЧЕСКОЕ</b><span>03:14:27</span></div>
      <section className="game-grid">
        <div className="sub-status terminal-panel">
          <p className="terminal-label">СХЕМА СУБМАРИНЫ / ПАЛУБА A</p>
          <div className="sub-schematic">
            <div className="room reactor-room"><span>РЕАКТОР</span><b>{reactor}%</b></div>
            <div className="room"><span>МЕДБЛОК</span><i>СТАБ.</i></div>
            <div className="room wet"><span>БАЛЛАСТ</span><i>{pump ? 'ОТКАЧКА' : 'ЗАТОПЛЕН'}</i></div>
            <div className="room"><span>ШЛЮЗ</span><i>ЗАКРЫТ</i></div>
            <div className="room honk-room"><span>ЧАСОВНЯ</span><i>HONK</i></div>
          </div>
          <div className="control-row">
            <label>МОЩНОСТЬ РЕАКТОРА<input type="range" min="20" max="100" value={reactor} onChange={(e) => setReactor(Number(e.target.value))} /></label>
            <button className={pump ? 'online' : 'danger'} onClick={() => setPump(!pump)}>НАСОС {pump ? 'ВКЛ' : 'ВЫКЛ'}</button>
          </div>
        </div>
        <div className="biosensor terminal-panel">
          <p className="terminal-label">БИОСЕНСОР / ЭКИПАЖ</p>
          {['КЛОУН-07', 'МЕХАНИК', 'ВРАЧ', 'КАПИТАН'].map((name, i) => <div className="crew-signal" key={name}><span>{name}</span><i /><b>{i === 3 ? 'НЕТ СИГНАЛА' : `${94 - i * 13} BPM`}</b></div>)}
          <button className="honk-control" onClick={() => setSignal(!signal)}>{signal ? 'HONK ·––· ОТПРАВЛЕН' : 'ПОДАТЬ СИГНАЛ ·––·'}</button>
        </div>
        <div className="log terminal-panel">
          <p className="terminal-label">БОРТОВОЙ ЖУРНАЛ</p>
          <p><time>03:09</time> Насос 2 снова кашляет.</p>
          <p><time>03:11</time> Что-то прошло под килем.</p>
          <p><time>03:13</time> Капитан запретил гудок.</p>
          <p className="green"><time>03:14</time> Мы всё равно ответили.</p>
          <span className="cursor">_</span>
        </div>
        <div className="alarm-panel"><strong>ВНИМАНИЕ</strong><span>НАРУЖНОЕ ДАВЛЕНИЕ ПРЕВЫШАЕТ ДОПУСК</span></div>
      </section>
    </main>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [section, setSection] = useState<Section>('roles');
  const [selected, setSelected] = useState('captain');
  const [search, setSearch] = useState('');
  const [auth, setAuth] = useState<AuthMode | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [formName, setFormName] = useState('');
  const [formPass, setFormPass] = useState('');
  const [formRole, setFormRole] = useState('Капитан');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    restoreSession()
      .then((u) => {
        if (alive) setUser(u);
      })
      .finally(() => {
        if (alive) setAuthReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const entries = section === 'roles' ? roles : monsters;
  const filtered = entries.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));
  const active = useMemo(() => entries.find((item) => item.id === selected) ?? entries[0], [entries, selected]);

  function openBook(next: Section) {
    setSection(next);
    setSelected((next === 'roles' ? roles : monsters)[0].id);
    setPage('encyclopedia');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openAuth(mode: AuthMode) {
    setAuth(mode);
    setAuthError('');
    setAuthNotice('');
    setFormPass('');
    if (mode === 'login') {
      setFormName(user?.name ?? '');
    } else {
      setFormName('');
      setFormRole('Капитан');
    }
  }

  function closeAuth() {
    if (authBusy) return;
    setAuth(null);
    setAuthError('');
    setAuthNotice('');
    setFormPass('');
  }

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    if (authBusy) return;
    const name = formName.trim();
    const pass = formPass.trim();

    if (name.length < 3) {
      setAuthError('Позывной должен быть не короче 3 символов.');
      return;
    }
    if (!/^[A-Za-zА-Яа-яЁё0-9_ -]+$/.test(name)) {
      setAuthError('Позывной: только буквы, цифры, пробел, _ или -.');
      return;
    }
    if (pass.length < 6) {
      setAuthError('Код доступа должен быть не короче 6 символов.');
      return;
    }

    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      if (auth === 'register') {
        const result = await signUp(name, pass, formRole);
        if (result.needsEmailConfirm) {
          setAuthNotice('Досье создано. Теперь войди под этим позывным и кодом. Если вход не проходит, в Supabase нужно выключить подтверждение email (Auth > Providers > Email > Confirm email).');
          setAuth('login');
          setFormPass('');
          return;
        }
        setUser(result.user);
        closeAuth();
        return;
      }

      const logged = await signIn(name, pass);
      setUser(logged);
      closeAuth();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ошибка авторизации.';
      setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  }

  async function logout() {
    setAuthBusy(true);
    try {
      await signOut();
      setUser(null);
    } finally {
      setAuthBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setPage('home')} aria-label="На главную"><Mark /><span>HONK<br /><b>ARCHIVE</b></span></button>
        <nav aria-label="Главная навигация">
          <button className={page === 'home' ? 'active' : ''} onClick={() => setPage('home')}>ГЛАВНАЯ</button>
          <button className={page === 'encyclopedia' ? 'active' : ''} onClick={() => openBook('roles')}>ВИКИ</button>
          <button className={page === 'cult' ? 'active' : ''} onClick={() => setPage('cult')}>КУЛЬТ</button>
        </nav>
        <div className="auth-actions">
          {!authReady ? (
            <div className="auth-loading" aria-hidden="true">СВЯЗЬ...</div>
          ) : user ? (
            <>
              <div className="user-badge" title={`${user.role} · ${user.name}`}>
                <span className="user-dot" aria-hidden="true" />
                <span className="user-name">{user.name}</span>
                <small>{user.role}</small>
              </div>
              <button className="outline-button" onClick={logout} disabled={authBusy}>ВЫЙТИ</button>
            </>
          ) : (
            <>
              <button className="text-button" onClick={() => openAuth('login')}>ВОЙТИ</button>
              <button className="outline-button" onClick={() => openAuth('register')}>РЕГИСТРАЦИЯ</button>
            </>
          )}
        </div>
      </header>

      {page === 'home' ? (
        <main>
          <section className="hero">
            <div className="hero-image" style={{ backgroundImage: `linear-gradient(90deg, #06131c 4%, rgba(6,19,28,.92) 32%, rgba(6,19,28,.38) 73%, #06131c 100%), linear-gradient(0deg, #06131c 0%, transparent 35%), url(${import.meta.env.BASE_URL}images/screenshot-4.jpg)` }} />
            <div className="hero-grid" />
            <div className="hero-content">
              <p className="eyebrow">КЛОУНСКИЙ СИГНАЛ / ЕВРОПА / 3 842 М</p>
              <h1>ХОНК<span>.</span></h1>
              <p className="hero-copy">Быть сломанным — не стыдно.<br />Стыдно притворяться целым.</p>
              {user && (
                <div className="hero-welcome" aria-live="polite">
                  <span className="hero-welcome-dot" aria-hidden="true" />
                  <span>С возвращением, <b>{user.name}</b>. Досье {user.role.toLowerCase()}а активно.</span>
                </div>
              )}
              <div className="hero-buttons">
                <button className="primary-button" onClick={() => setPage('cult')}>СМОТРЕТЬ <b>→</b></button>
                {!user && <button className="ghost-button" onClick={() => openAuth('register')}>ВСТУПИТЬ В ЭКИПАЖ</button>}
              </div>
            </div>
            <div className="depth"><span>ГЛУБИНА</span><strong>3 842</strong><small>МЕТРА</small></div>
            <div className="sonar" aria-hidden="true"><i /><i /><i /></div>
          </section>

          <section className="quick-access">
            <button onClick={() => setPage('cult')}><span>01</span><div><b>ТЫ — КЛОУН</b><small>Не роль. Не костюм. Способ остаться собой.</small></div><strong>HONK</strong></button>
            <button onClick={() => setPage('cult')}><span>02</span><div><b>ТВОЙ ГРИМ — ТВОИ ШРАМЫ</b><small>Не смывай то, что помогло тебе выжить.</small></div><strong>HONK</strong></button>
            <button onClick={() => setPage('cult')}><span>03</span><div><b>ХОНКМАТЕР НЕ СПАСЁТ</b><small>Хонкматер попросила. Решение — твоё.</small></div><strong>HONK</strong></button>
          </section>

          <section className="submarine-section">
            <div className="submarine-shot"><img src={`${import.meta.env.BASE_URL}images/screenshot-1.jpg`} alt="Подлодка в Barotrauma" /><span>КОРПУС CLN-07 / РЖАВЧИНА 63%</span></div>
            <div className="submarine-copy"><p className="eyebrow">ДОМ, КОТОРЫЙ ТОНЕТ МЕДЛЕННО</p><h2>ПОДЛОДКА<br />«ПОСЛЕДНЯЯ ШУТКА»</h2><p>Балласт стонет. Реактор греется. В шлюзе сохнет рваный скафандр. Здесь каждый отсек помнит того, кто не успел закрыть люк.</p></div>
          </section>

          <section className="flash-section">
            <div className="flash-drive"><i /><b>CLN<br />0007</b><span>32 GB</span></div>
            <div className="hand-note"><span>нашедшему эту флешку:</span><p>не включай запись 08<br />рядом с балластом.</p><b>и если услышишь гудок —<br />ответь.</b><small>— К.</small></div>
          </section>

          <section className="news-section" id="news">
            <div className="section-heading"><div><p className="eyebrow">ПОСЛЕДНИЕ ПЕРЕДАЧИ</p><h2>СВОДКИ С ГЛУБИНЫ</h2></div><span>КАНАЛ 04 / ПРИЁМ СТАБИЛЬНЫЙ</span></div>
            <div className="news-grid">
              {news.map((item, index) => (
                <article className={index === 0 ? 'featured' : ''} key={item.title}>
                  <div className="news-image"><img src={item.image} alt={`Игровой кадр: ${item.title}`} /><span>{item.tag}</span></div>
                  <div className="news-body"><small>{item.date} · 2187</small><h3>{item.title}</h3><p>{item.text}</p><button>ЧИТАТЬ ЗАПИСЬ →</button></div>
                </article>
              ))}
            </div>
          </section>
        </main>
      ) : page === 'encyclopedia' ? (
        <main className="archive-page">
          <div className="archive-heading">
            <div><p className="eyebrow">ЦЕНТРАЛЬНАЯ БАЗА ДАННЫХ</p><h1>ЭНЦИКЛОПЕДИЯ ЕВРОПЫ</h1></div>
            <label><span>ПОИСК ПО АРХИВУ</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Введите название..." /></label>
          </div>
          <div className="ribbon-tabs">
            <button className={section === 'roles' ? 'active' : ''} onClick={() => openBook('roles')}>ПРОФЕССИИ</button>
            <button className={section === 'bestiary' ? 'active' : ''} onClick={() => openBook('bestiary')}>БЕСТИАРИЙ</button>
          </div>
          <div className="archive-layout">
            <aside className={`entry-list ${section === 'bestiary' ? 'bestiary-list' : ''}`}>
              <p>{section === 'roles' ? 'КЛАССЫ ЭКИПАЖА' : `ОБНАРУЖЕННЫЕ ВИДЫ · ${monsters.length}`}</p>
              {filtered.map((item, index) => (
                <button className={active.id === item.id ? 'active' : ''} key={item.id} onClick={() => setSelected(item.id)}>
                  <span>0{index + 1}</span><img src={item.image} alt="" /><div><b>{item.name}</b><small>{item.latin}</small></div>
                </button>
              ))}
              {!filtered.length && <div className="empty">В архиве нет совпадений</div>}
            </aside>

            <section className={`book ${section}`} key={`${section}-${active.id}`}>
              <div className="page left-page">
                <div className="paper-noise" />
                <p className="book-kicker">§ {section === 'roles' ? '5 — Классы экипажа' : '9 — Бестиарий глубин'}</p>
                <div className="entry-title">
                  <div className="portrait"><img src={active.image} alt={`Игровой кадр: ${active.name}`} /></div>
                  <div><span>{active.label}</span><h2>{active.name}</h2><i>{active.latin}</i></div>
                </div>
                <div className="ornament"><span>✦</span></div>
                <p className="description">{active.description}</p>
                <blockquote>«{active.quote}»</blockquote>
                <div className="rule-title">ОСОБЕННОСТИ</div>
                <ul className="duties">{active.duties.map((duty) => <li key={duty}>{duty}</li>)}</ul>
                <small className="page-no">СТР. 0{entries.indexOf(active) + 1}</small>
              </div>
              <div className="book-spine" />
              <div className="page right-page">
                <div className="paper-noise" />
                <p className="folio">ТАКТИЧЕСКИЕ ДАННЫЕ</p>
                <div className="rule-title">ПОКАЗАТЕЛИ</div>
                <div className="stats">{active.stats.map((stat) => <div className="stat" key={stat.name}><div><span>{stat.name}</span><b>{stat.display}</b></div><div className="stat-track"><i style={{ width: `${stat.value}%` }} /></div></div>)}</div>
                <div className="rule-title notes-title">ЗАМЕТКИ НА ПОЛЯХ</div>
                <ol className="notes">{active.notes.map((note, index) => <li key={note}><span>{index + 1}</span>{note}</li>)}</ol>
                <div className="stamp">EUROPA<br />ARCHIVE</div>
                <small className="page-no right">СЕКТОР E-4</small>
              </div>
            </section>
          </div>
        </main>
      ) : page === 'cult' ? (
        <CultPage onEnter={() => setPage('home')} />
      ) : (
        <main />
      )}

      <footer><div className="brand"><Mark /><span>HONK <b>ARCHIVE</b></span></div><p>«Мы не ненавидим создателя. Мы его оплакиваем»</p><span>СИГНАЛ: ·––· / ЕВРОПА</span></footer>

      {auth && (
        <div className="modal-backdrop" onMouseDown={closeAuth}>
          <section className="auth-modal" onMouseDown={(e) => e.stopPropagation()}>
            <button className="close" onClick={closeAuth} aria-label="Закрыть" disabled={authBusy}>×</button>
            <p className="eyebrow">ДОСТУП К БАЗЕ ДАННЫХ</p>
            <h2>{auth === 'login' ? 'ВХОД В СИСТЕМУ' : 'НОВЫЙ ЧЛЕН ЭКИПАЖА'}</h2>
            {user && auth === 'login' && <p className="auth-hint">Сессия уже активна: <b>{user.name}</b>. Можно войти под другим позывным.</p>}
            <form className="auth-form" onSubmit={handleAuthSubmit}>
              <label>ПОЗЫВНОЙ
                <input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Введите позывной"
                  autoComplete="username"
                  maxLength={24}
                  required
                  disabled={authBusy}
                />
              </label>
              <label>КОД ДОСТУПА
                <input
                  type="password"
                  value={formPass}
                  onChange={(e) => setFormPass(e.target.value)}
                  placeholder="Минимум 6 символов"
                  autoComplete={auth === 'login' ? 'current-password' : 'new-password'}
                  maxLength={48}
                  required
                  disabled={authBusy}
                />
              </label>
              {auth === 'register' && (
                <label>НАЗНАЧЕНИЕ
                  <select value={formRole} onChange={(e) => setFormRole(e.target.value)} disabled={authBusy}>
                    <option>Капитан</option>
                    <option>Инженер</option>
                    <option>Врач</option>
                    <option>Механик</option>
                    <option>Офицер безопасности</option>
                    <option>Ассистент</option>
                  </select>
                </label>
              )}
              {authError && <p className="auth-error" role="alert">{authError}</p>}
              {authNotice && <p className="auth-notice" role="status">{authNotice}</p>}
              <button className="primary-button" type="submit" disabled={authBusy}>
                {authBusy ? 'СВЯЗЬ С БАЗОЙ...' : auth === 'login' ? 'ПОДТВЕРДИТЬ ВХОД' : 'СОЗДАТЬ ДОСЬЕ'}
              </button>
            </form>
            <button className="auth-switch" type="button" onClick={() => openAuth(auth === 'login' ? 'register' : 'login')} disabled={authBusy}>
              {auth === 'login' ? 'Нет досье? Зарегистрироваться' : 'Уже есть досье? Войти'}
            </button>
            <small>Авторизация через Supabase. Аккаунт работает на всех устройствах.</small>
          </section>
        </div>
      )}
    </div>
  );
}
