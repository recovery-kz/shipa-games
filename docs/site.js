// Почта поддержки: впишите адрес один раз, он появится на сайте и в политике.
const MAIL = 'shipagameskz@gmail.com';
const NO_MAIL = {
  ru: 'Адрес почты появится здесь до выхода игры.',
  kk: 'Пошта мекенжайы ойын шыққанға дейін осында пайда болады.',
  en: 'Our email address will appear here before the game is released.',
};

// Русский текст лежит прямо в HTML, здесь переводы по ключам data-k.
const T = {
 "kk": {
  "n1": "Ойындар мен қолданбалар",
  "p0": "Ойындар мен қолданбалар",
  "p1": "Түнгі далада бауырын іздеген Жолаушы туралы карталық рогалик. Бес түн, сөнуге шақ тұрған алау және аңыздардағы 29 жан иесі.",
  "p2": "Ойын туралы толығырақ",
  "p3": "Келесі ойындар мен қолданбалар осы жерде пайда болады.",
  "n4": "Байланыс",
  "h1": "Мобильді ойындар мен қолданбалар жасаймыз",
  "hp": "Алғашқы ойынымыз — «Қара Дала», қазақ фольклоры желісімен жасалған карталық рогалик. Оны Google Play-ге шығаруға дайындап жатырмыз.",
  "b1": "Біздің жобалар",
  "b2": "Браузерде ойнау",
  "gs": "Dark Steppe",
  "g1": "Сен Мыстан кемпірдің киіз үйінде, бөтен ошақтың басында ояндың. Сыртта боран, ал қараңғыда қазақ фольклорындағы жан иелері кезіп жүр. Кемпір бес түннен өтсең, бауырыңның қайда екенін көрсетуге уәде береді.",
  "g2": "Әр түн — бес шеңбер. Карталар алауды айнала жатыр, әр қадамда екеуінің бірін таңдайсың: шайқасу, отқа отын салу, қару алу немесе өткеннің бір бөлігін қайтару.",
  "soon": "Жақында Google Play-де",
  "s1": "Карталар шеңбері алауды айнала қозғалады. Ең жақын екеуі ғана қолжетімді.",
  "s2": "От әлсіреген сайын карталар азырақ көрінеді.",
  "s3": "Шеңберлер арасында саудагер тиынға отвар мен сексеуіл береді.",
  "s4": "Мыстан кемпір ошақ басында түннің басталуын күтіп отыр.",
  "r0": "От — жарық, ал ол таусылады",
  "r1": "Алауды сақта",
  "r1p": "Әр қадам дерлік отты азайтады. От әлсіресе, азырақ көресің, ал үй айналасындағы қараңғылық қауіптірек.",
  "r2": "Соққыны есепте",
  "r2p": "Картаның үстіндегі жазу сенің соққың мен жаудың жауабын алдын ала көрсетеді. Қару, тұмар және шапан жағдайды өзгертеді, бірақ зат ауыстыру бір жүріс алады.",
  "r3": "Нені есте сақтайсың",
  "r3p": "Естелікті сақтауға, от үшін өртеуге немесе кемпірге беруге болады. Оқиғаның немен аяқталатыны осыған байланысты.",
  "c0": "Үйдің айналасында кім жүр",
  "c1": "Аңыздар кітабында 29 жан иесі бар. Кездескен әрқайсысы туралы ел аузындағы әңгімені оқуға болады. Міне, сегізі.",
  "tg": "Көбірек аңыз бен әңгіме — Ayel Telegram-арнасында",
  "m0": "Даладан өтудің үш жолы",
  "m1": "Оқиға",
  "m1p": "Бес түн, бауырыңды іздеу және бірнеше аяқталу нұсқасы. Түндер арасында өзіңмен қалатын артықшылықты таңдайсың.",
  "m2": "Шексіз дала",
  "m2p": "Түн соңынан түн, соңы жоқ. Жаулар күшейе береді, ал мүмкіндік біреу: от сөнсе, жорық аяқталады.",
  "m3": "Күнделікті жорық",
  "m3p": "Бүгін бәріне бірдей карталар. Ұпайыңды достарыңмен салыстыр.",
  "m4": "Қазақ, орыс және ағылшын тілдерінде ойнауға болады.",
  "k0": "Бізге жазыңыз",
  "k1": "Қате таптыңыз ба, идеяңыз бар ма немесе ойын туралы жазғыңыз келе ме? Барлық хатты оқимыз.",
  "pp": "Құпиялық саясаты",
  "zhez": "Жезтырнақ",
  "zhezp": "Қазақ ертегілерінде Жезтырнақ — мыс тырнақты жауыз сиқыршы, адам жейтін кемпір, батырды жылы сөзбен алдап шақырады. Оны күшпен емес, айламен жеңуге болады.",
  "azh": "Айдаһар",
  "azhp": "Айдаһар — қазақ ертегілері мен эпостарындағы жыландай айдаһар. Ол бұлақ көздерін күзетіп, құрбандық талап етеді: өлтірілмейінше, халық сусыз қалады. Ол — тек батыр жеңе алатын қорқынышты күштің белгісі.",
  "deu": "Дәу",
  "deup": "Дәу — қазақ ертегілеріндегі алып; сөздің өзі парсының «дев» атауынан келген. Ол орасан зор әрі өте мықты, бірақ көбіне аңқау: батырды айла құтқарады. Дәудің аяқ дүбірі бір шақырымнан естіледі.",
  "obyr": "Обыр",
  "obyrp": "Обыр — түркі наным-ұғымындағы жан сорғыш жын-сиқыршы: қанды да өмір күшін де сорады. Ертегілерде зұлым сиқыршы немесе жанды сорушы кемпір болып кездеседі. Одан от, дұға және темір қорғайды дейді.",
  "su": "Су иесі",
  "sup": "Су иесі — «судың иесі»: қазақ нанымында әр табиғат күшінің өз иесі бар. Суды қастерлейді: оны ластамайды, түкірмейді. Ашуланған су иесі батырып жіберуі мүмкін, ал оны құрметтегенге көмектеседі.",
  "mangurt": "Мәңгүрт",
  "mangurtp": "Мәңгүрт — есінен айырылған адам. Аңыз бойынша, тұтқынның қырылған басына шикі түйе терісін кигізген: ол кеуіп, бас сүйегін қысқан, ал адам руын да, атын да, анасын да ұмытқан. Ол еріксіз құлға айналған. Бұл — өзін жоғалтудың не екені туралы сұмдық әңгіме, оны бүкіл дала біледі.",
  "umai": "Ұмай ана",
  "umaip": "Ұмай ана — түркі дәстүрінде балалар мен аналардың, шаңырақтың жарық қамқоршысы, ең көне құдайлардың бірі. Босанушы әйел мен нәрестені қорғау үшін оған жалбарынған. Мұнда ол суық пен қараңғылықтан бұзылған: бесік жыры күш алып, ұйықтатады.",
  "orman": "Орман иесі",
  "ormanp": "Орман иесі — «орманның иесі». Қазақтар көл де, тоғай да, тау да көрінбейтін иесі бар деп білген, оны құрметтеу керек. Ол ағашты керексіз сындырып, шу шығарғандарды ұнатпайды. Ашуланған иесі жолды шатастырып, жылуды тартып алады."
 },
 "en": {
  "n1": "Games and apps",
  "p0": "Games and apps",
  "p1": "A card roguelike about a Traveler searching for his brother in the night steppe. Five nights, a fire about to go out and 29 creatures from legend.",
  "p2": "More about the game",
  "p3": "Our next games and apps will appear here.",
  "n4": "Contact",
  "h1": "We make mobile games and apps",
  "hp": "Our first game is Kara Dala, a card roguelike inspired by Kazakh folklore. We are preparing it for release on Google Play.",
  "b1": "Our projects",
  "b2": "Play in browser",
  "gs": "Dark Steppe",
  "g1": "You wake beside a stranger’s hearth in the yurt of the old woman Mystan Kempir. A blizzard rages outside, and creatures of Kazakh folklore roam the dark. She promises to show you where your brother is, if you survive five nights.",
  "g2": "Each night is five circles. The cards lie in a ring around the fire, and every step is a choice between two: fight, feed the flames, pick up a weapon or recover a piece of the past.",
  "soon": "Coming soon to Google Play",
  "s1": "The ring of cards turns around the fire. The two nearest are in reach.",
  "s2": "As the fire weakens, fewer cards can be seen.",
  "s3": "Between circles, a trader swaps coins for broth and saxaul.",
  "s4": "Mystan Kempir waits by the hearth for the night to begin.",
  "r0": "Fire is light, and it runs out",
  "r1": "Guard the fire",
  "r1p": "Almost every step burns fire. The weaker it gets, the less you see and the more dangerous the dark around the yurt.",
  "r2": "Count the blows",
  "r2p": "A hint above each card shows your hit and the enemy’s reply in advance. A weapon, a tumar and a shapan shift the odds, but swapping gear costs a turn.",
  "r3": "Decide what to remember",
  "r3p": "A memory can be kept, burned for fire or given to the old woman. How the story ends depends on it.",
  "c0": "What roams around the yurt",
  "c1": "The book of legends holds 29 creatures. Meet one and you can read what people told about it. Here are eight.",
  "tg": "More legends and stories on the Ayel Telegram channel",
  "m0": "Three ways across the steppe",
  "m1": "Story",
  "m1p": "Five nights, the search for your brother and several endings. Between nights you choose a perk that stays with you.",
  "m2": "Endless Steppe",
  "m2p": "Night after night, with no ending. Enemies grow stronger and you have one chance: when the fire dies, the run is over.",
  "m3": "Daily Run",
  "m3p": "Everyone gets the same cards today. Compare your score with friends.",
  "m4": "Playable in Russian, Kazakh and English.",
  "k0": "Write to us",
  "k1": "Found a bug, have an idea or want to cover the game? We read every message.",
  "pp": "Privacy policy",
  "zhez": "Zheztyrnak",
  "zhezp": "In Kazakh tales Zheztyrnak, \"Copper Claw\", is a wicked witch with copper nails, a man-eater who lures the hero with kind words. She is beaten by cunning, not by strength.",
  "azh": "Aidahar",
  "azhp": "Aidahar is the dragon-serpent of Kazakh tales and epics. It guards springs and demands a victim; until it is slain, the people go without water. It stands for a terrible power that only a hero can overcome.",
  "deu": "The Dau",
  "deup": "The Dau is a giant of Kazakh tales; the word itself comes from the Persian \"div\". It is immense and terribly strong, yet usually simple-minded, and the hero is saved by cunning. Its tread can be heard a verst away.",
  "obyr": "Obyr",
  "obyrp": "Obyr is the vampiric spirit of Turkic belief: a sorcerer or witch who drinks blood and vitality. In tales it appears as a wicked sorcerer or a crone who drains life. Fire, prayer and iron are said to guard against it.",
  "su": "Su Iyesi",
  "sup": "Su Iyesi, the \"master of water\": in Kazakh belief every element has its owner. Water is cherished: it is not fouled, nor spat into. An angered master of the water may drown a person, while he helps those who honored him.",
  "mangurt": "Mankurt",
  "mangurtp": "The Mankurt is a person robbed of memory. According to the legend, a raw camel hide was fastened over a captive's shaven head; as it dried it tightened around the skull, and the man forgot his clan, his name, his mother. He became a will-less slave. It is a terrible tale of what it means to lose oneself, told across the steppe.",
  "umai": "Umai Ana",
  "umaip": "Umai Ana is, in the Turkic tradition, the bright protector of children, mothers and the hearth, one of the most ancient deities. People turned to her to guard mothers and infants in childbirth. Here she is twisted by cold and darkness: her lullaby lulls you so deeply that it drains your strength.",
  "orman": "Orman Iyesi",
  "ormanp": "Orman Iyesi is the \"master of the forest\". The Kazakhs believed that every place, be it lake, grove or mountain, has an unseen owner who must be shown respect. He dislikes those who break trees needlessly and make noise. An angered master tangles the paths and draws out your warmth."
 }
};

const items = [...document.querySelectorAll('[data-k]')];
const ru = items.map(e => e.textContent);
const LANGS = ['ru', 'kk', 'en'];

function setLang(l) {
  document.documentElement.lang = l;
  items.forEach((e, i) => { e.textContent = l === 'ru' ? ru[i] : T[l][e.dataset.k] ?? ru[i]; });
  document.querySelectorAll('main article').forEach(a => { a.hidden = a.lang !== l; });
  document.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  document.querySelectorAll('[data-mail]').forEach(p => {
    if (!MAIL) { p.textContent = NO_MAIL[p.closest('article')?.lang || l]; return; }
    const a = document.createElement('a');
    a.href = 'mailto:' + MAIL; a.textContent = MAIL; p.replaceChildren(a);
  });
}
document.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => {
  setLang(b.dataset.l);
  try { localStorage.setItem('shipa-lang', b.dataset.l); } catch (e) {}
}));

// Язык: из ссылки (privacy.html#en), затем сохранённый, иначе русский.
let start = location.hash.slice(1);
if (!LANGS.includes(start)) { try { start = localStorage.getItem('shipa-lang'); } catch (e) {} }
setLang(LANGS.includes(start) ? start : 'ru');
