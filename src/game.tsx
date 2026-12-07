"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

type Phase = "menu" | "intro" | "nightIntro" | "play" | "deal" | "complete" | "dead";
type Side = "left" | "right";
type CardKind =
  | "enemy"
  | "spirit"
  | "fuel"
  | "hearth"
  | "healing"
  | "weapon"
  | "charm"
  | "armor"
  | "memory"
  | "event"
  | "zheztyrnak"
  | "albasty"
  | "suIyesi"
  | "kishi"
  | "karakurt"
  | "zhalmauyz"
  | "azhdaha"
  | "buzhai"
  | "obyr"
  | "sorel"
  | "tautai"
  | "azhina"
  | "ubbe"
  | "kuldirgish"
  | "exit";

type GameCard = {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  kind: CardKind;
  health?: number;
  strength?: number;
  agility?: number;
  art?: string;
  creature?: string;
  maxHealth?: number;
  engaged?: boolean;
};

type Stats = {
  health: number;
  maxHealth: number;
  strength: number;
  defense: number;
  agility: number;
  will: number;
  fire: number;
  maxFire: number;
  memory: number;
};

type Gear = {
  weapon: string;
  weaponDamage: number;
  charm: string;
  hasTumar: boolean;
  armor: string;
  hearth: string;
  hearthBonus: number;
};

type MetaProgress = {
  nights: number;
  legacyBonus: number;
  keptMemories: number;
  givenMemories: number;
  discovered: string[];
};

type AudioEngine = {
  ctx: AudioContext;
  master: GainNode;
  timers: number[];
  wind: HTMLAudioElement;
  drone: HTMLAudioElement;
  dombra: HTMLAudioElement;
  wolf: HTMLAudioElement;
};

type GearSlot = "weapon" | "charm" | "armor" | "hearth";

type RoundReport = {
  completedRound: number;
  nextRound: number;
};

type EquipmentFlight = {
  kind: "weapon" | "charm" | "armor" | "hearth" | "fuel" | "memory" | "healing";
  art?: string;
  icon: string;
};

const MEMORY_FRAGMENTS = [
  { title: "Красная нить", text: "Мать затягивает узел на твоём запястье и велит не отвечать голосам, которые зовут из степи твоим именем." },
  { title: "Два следа", text: "В буране был один конь, но по обе стороны от него тянулись следы двух людей. Один из них шёл босиком." },
  { title: "Ладонь на стекле", text: "Ребёнок выводит твоё имя на запотевшем окне. Последнюю букву стирает чья-то рука снаружи." },
  { title: "Пустая колыбель", text: "В юрте качается бесік. Ты слышишь колыбельную, хотя внутри лежит только горсть холодной земли." },
  { title: "Чёрная вода", text: "Твой спутник отпускает поводья у берега. Ты обещаешь вернуться за ним, но поворачиваешь коня в степь." },
  { title: "Три удара", text: "Из запечатанного кургана трижды стучат по камню. На третий удар ты отвечаешь — и дверь открывается внутрь." },
  { title: "Медный коготь", text: "На камне выбито имя твоего рода. Под ним свежая царапина, оставленная длинным медным ногтем." },
  { title: "Чужая тень", text: "Перед бурей твоя тень отделяется от ног и поворачивает голову туда, откуда ещё не донёсся вой." },
  { title: "Белый платок", text: "Кто-то машет тебе с вершины кургана белым платком. Ты узнаёшь человека лишь тогда, когда он исчезает." },
  { title: "Несдержанное обещание", text: "У костра чья-то ладонь лежит в твоей. «До рассвета будем вместе», — говоришь ты, уже зная, что уйдёшь один." },
  { title: "Собственное лицо", text: "В медном зеркале вместо тебя отражается Мыстан кемпір. Она улыбается и шепчет: «Ты сам попросил забыть»." },
  { title: "Настоящее имя", text: "Имя возвращается вместе с болью. Старуха произносит его на мгновение раньше, чем ты успеваешь открыть рот." },
];

const EMPTY_META: MetaProgress = {
  nights: 0,
  legacyBonus: 0,
  keptMemories: 0,
  givenMemories: 0,
  discovered: [],
};

const BESTIARY = [
  { id: "wolf", name: "Степной волк", mark: "◖", description: "Охотится в темноте. Быстрый зверь может ударить раньше Путника." },
  { id: "shadow", name: "Замёрзшая тень", mark: "♟", description: "Остаток погибшего путника. Высасывает тепло и гасит огонь." },
  { id: "spirit", name: "Блуждающий дух", mark: "○", description: "Не выносит яркого пламени, но становится опасным возле угасающего очага." },
  { id: "zheztyrnak", name: "Жезтырнақ", mark: "♕", description: "Молчаливая красавица с медными когтями. Прячет руки и гипнотизирует взглядом." },
  { id: "albasty", name: "Албасты", mark: "Ұ", description: "Ночная демоница, которая давит волю и принимает обманчивый человеческий облик. Тұмар ослабляет её власть." },
  { id: "su-iyesi", name: "Су иесі", mark: "≈", description: "Хозяин чёрной воды. Гасит очаг и утягивает путника туда, где нет дна." },
  { id: "zhalmauyz", name: "Жалмауыз кемпір", mark: "ϟ", description: "Древняя людоедка и оборотень. Иногда помогает героям сказок, но в этой юрте требует память." },
  { id: "azhdaha", name: "Айдаһар", mark: "S", description: "Древний змеиный образ. В сказаниях может быть женщиной-змеёй; у Байтерека лежит в нижнем мире и пожирает золотые яйца Самрук." },
  { id: "buzhai", name: "Бөжәй", mark: "Б", description: "Казахская «бабайка» Западного и Центрального Казахстана. Когтистая старуха приходит ночью и утаскивает непослушных детей." },
  { id: "obyr", name: "Обыр", mark: "●", description: "Бестелесный огненный дух. По ночам покидает тело носителя, принимает разные облики, насылает болезни и высасывает жизнь." },
  { id: "sorel", name: "Сөрел", mark: "Ұ", description: "Супруг Жезтырнақ. Преследует того, кто одолел меднокогтую вампиршу, и приходит мстить из темноты." },
  { id: "tautai", name: "Таутайлақ", mark: "ϟ", description: "Демоница с острым языком, способным дробить камни, разрушать горы и срезать защиту с человека." },
  { id: "azhina", name: "Ажына", mark: "↑", description: "Демоница-оборотень. Принимает облик мирного животного, заманивает путника и внезапно вырастает до огромных размеров." },
  { id: "ubbe", name: "Үббе", mark: "≈", description: "Водяное чудовище, которое хватает купающихся и утягивает их на дно." },
  { id: "kuldirgish", name: "Күлдіргіш", mark: "⌇", description: "Обманчивая красавица у воды. Заманивает одиноких путников, щекочет их до смерти и утягивает на дно." },
];

const MAX_ROUNDS = 5;
const RING_STEP_LIMIT = 7;
const ROUND_NAMES = ["", "Войлочная юрта", "Степь без следов", "Чёрная вода", "Курганы бури", "Небо без Тенгри"];

const INITIAL_STATS: Stats = {
  health: 20,
  maxHealth: 20,
  strength: 3,
  defense: 1,
  agility: 2,
  will: 1,
  fire: 14,
  maxFire: 14,
  memory: 0,
};

const INITIAL_GEAR: Gear = {
  weapon: "Без оружия",
  weaponDamage: 0,
  charm: "Нет",
  hasTumar: false,
  armor: "Старый шапан",
  hearth: "Нет",
  hearthBonus: 0,
};

const INTRO_LINES = [
  "Ты очнулся у чужого очага. Снаружи воет ветер, а стены юрты дрожат от его порывов.",
  "Старуха напротив не называет своего имени. Она велит пройти пять кругов и выбраться из юрты до рассвета.",
  "Но ты не помнишь ни дома, ни своего имени. Только обещание, которое кому-то не сдержал.",
];

const NIGHT_TRANSITIONS = [
  { title: "Кто-то ходит вокруг юрты", text: "Ветер стих. Снаружи слышны медленные шаги. Они останавливаются возле двери, но никто не входит.", art: "./images/steppe-omen.webp" },
  { title: "За занавеской появился силуэт", text: "У очага стало холоднее. За занавеской стоит высокая неподвижная фигура, которой раньше не было.", art: "./images/black-silhouette.webp" },
  { title: "Иней покрыл стены юрты", text: "Температура резко падает. На кереге появляется иней, а духи подходят всё ближе к освещённой части юрты.", art: "./images/frozen-spirit.webp" },
  { title: "Мыстан кемпір изменилась", text: "Лицо старухи выглядит моложе, но глаза становятся темнее. Она помнит всё, что Путник отдал ей прошлой ночью.", art: "./images/mystan-kempir.webp" },
  { title: "Дверь снова открылась в степь", text: "В щели виден слабый свет, но за порогом по-прежнему ночь. Выход из юрты снова не привёл к рассвету.", art: "./images/yurt-exit.webp" },
  { title: "Существа окружили юрту", text: "Звёзды скрылись за тучами. Снаружи слышны шаги, дыхание и скрежет когтей. Начинается последняя ночь.", art: "./images/azhdaha.webp" },
];

const RULES = [
  { icon: "◉", title: "Цель", text: "Пройдите 5 кругов, сохраните огонь и выйдите из юрты до рассвета." },
  { icon: "▦", title: "Карты", text: "На кошме лежат четыре карты. Нажмите на любую, чтобы разыграть её и открыть следующую." },
  { icon: "◖", title: "Бой", text: "Перед атакой карта показывает ваш удар и ответный урон противника." },
  { icon: "╱", title: "Перки", text: "Нож, шапан, тұмар, очаг и другие усиления не отнимают здоровье или огонь и автоматически занимают свои места." },
  { icon: "♨", title: "Огонь", text: "Каждый ход расходует огонь. Когда костёр гаснет, карты темнеют, а холод отнимает здоровье." },
  { icon: "✦", title: "Память и двери", text: "Воспоминания возвращают прошлое. Дверь завершает круг и приближает рассвет." },
];

const TUTORIAL_STEPS = [
  { title: "Выберите карту", text: "Перед вами четыре карты. Нажать можно на любую из них.", target: "cards" },
  { title: "Смотрите на последствия", text: "Нижняя строка карты заранее показывает получаемый бонус или ответный урон.", target: "forecast" },
  { title: "Снаряжайте Путника", text: "Нож, тұмар, шапан и перк очага сами перемещаются в соответствующие места возле героя.", target: "gear" },
  { title: "Берегите костёр", text: "Огонь уменьшается почти после каждого выбора. Слабое пламя скрывает свойства карт.", target: "fire" },
  { title: "Ищите дверь", text: "После нескольких ходов откроются двери. Выберите одну, чтобы завершить круг.", target: "door" },
];

function firstRing(): GameCard[] {
  return [
    { id: "wolf-a", name: "Степной волк", subtitle: "Здоровье 5 · Атака 4", icon: "◖", kind: "enemy", health: 5, strength: 4, agility: 3, art: "./images/steppe-wolf.webp", creature: "wolf" },
    { id: "potion-a", name: "Целебный отвар", subtitle: "Лечит 6 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
    { id: "voice-a", name: "Голос в темноте", subtitle: "Испытание воли", icon: "≋", kind: "event", art: "./images/steppe-omen.webp" },
    { id: "tumar-a", name: "Тұмар", subtitle: "Воля увеличится на 1", icon: "◇", kind: "charm", art: "./images/tumar.webp" },
    { id: "shadow-a", name: "Замёрзшая тень", subtitle: "Атака духа 4 · Гасит огонь", icon: "♟", kind: "spirit", strength: 4, art: "./images/frozen-spirit.webp", creature: "shadow" },
    { id: "buzhai-a", name: "Бөжәй", subtitle: "Приходит ночью · Вселяет страх", icon: "Б", kind: "buzhai", strength: 3, art: "./images/buzhai.webp", creature: "buzhai" },
    { id: "memory-a", name: "Обещание у костра", subtitle: "Вернет часть прошлого", icon: "✦", kind: "memory", art: "./images/lost-memory.webp" },
    { id: "knife-a", name: "Нож путника", subtitle: "Атака увеличится на 2", icon: "╱", kind: "weapon", art: "./images/traveler-knife.webp" },
    { id: "tracks-a", name: "Следы у юрты", subtitle: "Проворство увеличится на 1", icon: "∴", kind: "event", art: "./images/steppe-omen.webp" },
    { id: "saksaul-a", name: "Сухой саксаул", subtitle: "Разжигает костёр", icon: "⌁", kind: "fuel", art: "./images/saksaul.webp" },
    { id: "albasty-a", name: "Албасты", subtitle: "Давит волю · Боится тұмара", icon: "Ұ", kind: "albasty", strength: 5, art: "./images/albasty.webp", creature: "albasty" },
    { id: "kindling-a", name: "Смоляная лучина", subtitle: "Быстро разжигает костёр", icon: "⌁", kind: "fuel", art: "./images/saksaul.webp" },
    { id: "shapan-a", name: "Тёплый шапан", subtitle: "Защита увеличится на 1", icon: "⌂", kind: "armor", art: "./images/shapan.webp" },
    { id: "hearth-a", name: "Кремень и трут", subtitle: "Топливо даёт ещё +1 огонь", icon: "◈", kind: "hearth", art: "./images/saksaul.webp" },
    { id: "potion-a2", name: "Кобылье молоко", subtitle: "Лечит 6 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
  ];
}

function secondRing(): GameCard[] {
  return [
    { id: "spirit-b", name: "Блуждающий дух", subtitle: "Боится яркого огня", icon: "○", kind: "spirit", strength: 5, art: "./images/wandering-spirit.webp", creature: "spirit" },
    { id: "saksaul-b", name: "Сухой саксаул", subtitle: "Разжигает костёр", icon: "⌁", kind: "fuel", art: "./images/saksaul.webp" },
    { id: "sorel-b", name: "Сөрел", subtitle: "Мстит за Жезтырнақ", icon: "Ұ", kind: "sorel", strength: 5, art: "./images/kishi.webp", creature: "sorel" },
    { id: "potion-b", name: "Горький отвар", subtitle: "Лечит 6 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
    { id: "shadow-b", name: "Замёрзшая тень", subtitle: "Крадёт тепло", icon: "♟", kind: "spirit", strength: 5, art: "./images/frozen-spirit.webp", creature: "shadow" },
    { id: "voice-b", name: "Шёпот брата", subtitle: "Испытание воли", icon: "≋", kind: "event", art: "./images/steppe-omen.webp" },
    { id: "zhez-b", name: "Жезтырнақ", subtitle: "Медные когти · Пронзительный крик", icon: "♕", kind: "zheztyrnak", art: "./images/zheztyrnak.webp", creature: "zheztyrnak" },
    { id: "albasty-b", name: "Албасты", subtitle: "Крадёт волю и здоровье", icon: "Ұ", kind: "albasty", strength: 6, art: "./images/albasty.webp", creature: "albasty" },
    { id: "memory-b", name: "Один конь", subtitle: "Вернет часть прошлого", icon: "✦", kind: "memory", art: "./images/lost-memory.webp" },
    { id: "shapan-b", name: "Волчья накидка", subtitle: "Защита увеличится на 1", icon: "⌂", kind: "armor", art: "./images/shapan.webp" },
    { id: "obyr-b", name: "Обыр", subtitle: "Огненный дух · Высасывает жизнь", icon: "●", kind: "obyr", strength: 4, art: "./images/karakurt.webp", creature: "obyr" },
    { id: "hearth-b", name: "Уголь предков", subtitle: "Предел огня и сила топлива +1", icon: "◈", kind: "hearth", art: "./images/saksaul.webp" },
    { id: "tracks-b", name: "Оборванный след", subtitle: "Проворство увеличится на 1", icon: "∴", kind: "event", art: "./images/steppe-omen.webp" },
    { id: "tumar-b", name: "Медный тұмар", subtitle: "Воля увеличится на 1", icon: "◇", kind: "charm", art: "./images/tumar.webp" },
    { id: "potion-c", name: "Талая вода", subtitle: "Лечит 4 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
    { id: "spirit-c", name: "Чёрный силуэт", subtitle: "Не любит свет", icon: "○", kind: "spirit", strength: 6, art: "./images/black-silhouette.webp", creature: "spirit" },
  ];
}

function thirdRing(): GameCard[] {
  return [
    { id: "ubbe-c0", name: "Үббе из камышей", subtitle: "Утягивает в воду · Огонь −2", icon: "≈", kind: "ubbe", strength: 6, art: "./images/ubbe.webp", creature: "ubbe" },
    { id: "fuel-c1", name: "Смоляной факел", subtitle: "Разжигает костёр", icon: "⌁", kind: "fuel", art: "./images/saksaul.webp" },
    { id: "azhina-c1", name: "Ажына", subtitle: "Растёт после каждого удара", icon: "↑", kind: "azhina", strength: 5, art: "./images/azhina.webp", creature: "azhina" },
    { id: "heal-c1", name: "Талая вода", subtitle: "Лечит 6 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
    { id: "ubbe-c1", name: "Үббе", subtitle: "Утягивает под воду", icon: "≈", kind: "ubbe", strength: 5, art: "./images/ubbe.webp", creature: "ubbe" },
    { id: "memory-c1", name: "След детской ладони", subtitle: "Вернет часть прошлого", icon: "✦", kind: "memory", art: "./images/lost-memory.webp" },
    { id: "kuldir-c2", name: "Күлдіргіш", subtitle: "Смеётся у чёрной воды", icon: "⌇", kind: "kuldirgish", strength: 7, art: "./images/kuldirgish.webp", creature: "kuldirgish" },
    { id: "tumar-c1", name: "Костяной тұмар", subtitle: "Воля увеличится на 1", icon: "◇", kind: "charm", art: "./images/tumar.webp" },
    { id: "spirit-c2", name: "Утопший кочевник", subtitle: "Атака духа 6", icon: "○", kind: "spirit", strength: 6, art: "./images/drowned-nomad.webp", creature: "spirit" },
    { id: "tracks-c1", name: "Шорох в камышах", subtitle: "Проворство увеличится на 1", icon: "∴", kind: "event", art: "./images/steppe-omen.webp" },
    { id: "albasty-c1", name: "Албасты у воды", subtitle: "Крадёт волю", icon: "Ұ", kind: "albasty", strength: 7, art: "./images/albasty.webp", creature: "albasty" },
    { id: "shapan-c1", name: "Шапан рыбака", subtitle: "Защита увеличится на 1", icon: "⌂", kind: "armor", art: "./images/shapan.webp" },
    { id: "hearth-c", name: "Огниво бақсы", subtitle: "Предел огня и сила топлива +1", icon: "◈", kind: "hearth", art: "./images/saksaul.webp" },
    { id: "heal-c2", name: "Солёный отвар", subtitle: "Лечит 6 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
  ];
}

function fourthRing(): GameCard[] {
  return [
    { id: "zhal-d1", name: "Жалмауыз кемпір", subtitle: "Пожирает память · Атака 7", icon: "ϟ", kind: "zhalmauyz", strength: 7, art: "./images/zhalmauyz.webp", creature: "zhalmauyz" },
    { id: "knife-d1", name: "Кривой қанжар", subtitle: "Атака увеличится на 2", icon: "╱", kind: "weapon", art: "./images/traveler-knife.webp" },
    { id: "tautai-d1", name: "Таутайлақ", subtitle: "Острый язык срезает защиту", icon: "ϟ", kind: "tautai", strength: 6, art: "./images/tautai-laq.webp", creature: "tautai" },
    { id: "fuel-d1", name: "Древний саксаул", subtitle: "Разжигает костёр", icon: "⌁", kind: "fuel", art: "./images/saksaul.webp" },
    { id: "azhdaha-d1", name: "Дыхание Айдаһара", subtitle: "Атака 8 · Огонь −3", icon: "S", kind: "azhdaha", strength: 8, art: "./images/azhdaha.webp", creature: "azhdaha" },
    { id: "heal-d1", name: "Горький кумыс", subtitle: "Лечит 6 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
    { id: "zhez-d1", name: "Жезтырнақ", subtitle: "Медные когти в буре", icon: "♕", kind: "zheztyrnak", art: "./images/zheztyrnak.webp", creature: "zheztyrnak" },
    { id: "memory-d1", name: "Имя на камне", subtitle: "Вернет часть прошлого", icon: "✦", kind: "memory", art: "./images/lost-memory.webp" },
    { id: "obyr-d1", name: "Обыр с кургана", subtitle: "Покидает тело старухи ночью", icon: "●", kind: "obyr", strength: 7, art: "./images/kishi.webp", creature: "obyr" },
    { id: "tumar-d1", name: "Серебряный тұмар", subtitle: "Воля увеличится на 1", icon: "◇", kind: "charm", art: "./images/tumar.webp" },
    { id: "albasty-d1", name: "Старая Албасты", subtitle: "Крадёт волю и здоровье", icon: "Ұ", kind: "albasty", strength: 8, art: "./images/albasty.webp", creature: "albasty" },
    { id: "shapan-d1", name: "Панцирный шапан", subtitle: "Защита увеличится на 1", icon: "⌂", kind: "armor", art: "./images/shapan.webp" },
    { id: "hearth-d", name: "Жар кургана", subtitle: "Предел огня и сила топлива +1", icon: "◈", kind: "hearth", art: "./images/saksaul.webp" },
    { id: "heal-d2", name: "Травы баксы", subtitle: "Лечит 6 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
  ];
}

function fifthRing(): GameCard[] {
  return [
    { id: "azhdaha-e1", name: "Айдаһар", subtitle: "Здоровье 12 · Атака 9", icon: "S", kind: "azhdaha", health: 12, strength: 9, art: "./images/azhdaha.webp", creature: "azhdaha" },
    { id: "heal-e1", name: "Последний отвар", subtitle: "Лечит 6 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
    { id: "zhal-e1", name: "Жалмауыз кемпір", subtitle: "Требует память · Атака 8", icon: "ϟ", kind: "zhalmauyz", strength: 8, art: "./images/zhalmauyz.webp", creature: "zhalmauyz" },
    { id: "fuel-e1", name: "Небесный огонь", subtitle: "Разжигает костёр", icon: "⌁", kind: "fuel", art: "./images/saksaul.webp" },
    { id: "ubbe-e1", name: "Үббе глубины", subtitle: "Вода под небом · Атака 8", icon: "≈", kind: "ubbe", strength: 8, art: "./images/ubbe.webp", creature: "ubbe" },
    { id: "memory-e1", name: "Твоё настоящее имя", subtitle: "Вернет часть прошлого", icon: "✦", kind: "memory", art: "./images/lost-memory.webp" },
    { id: "zhez-e1", name: "Жезтырнақ", subtitle: "Последняя охотница", icon: "♕", kind: "zheztyrnak", art: "./images/zheztyrnak.webp", creature: "zheztyrnak" },
    { id: "tumar-e1", name: "Тұмар предков", subtitle: "Воля увеличится на 1", icon: "◇", kind: "charm", art: "./images/tumar.webp" },
    { id: "albasty-e1", name: "Албасты без лица", subtitle: "Крадёт волю", icon: "Ұ", kind: "albasty", strength: 8, art: "./images/albasty.webp", creature: "albasty" },
    { id: "heal-e2", name: "Белый отвар", subtitle: "Лечит 6 здоровья", icon: "◒", kind: "healing", art: "./images/healing-broth.webp" },
    { id: "azhina-e1", name: "Великанша Ажына", subtitle: "Меняет облик и растёт", icon: "↑", kind: "azhina", strength: 8, art: "./images/azhina.webp", creature: "azhina" },
    { id: "armor-e1", name: "Шапан предка", subtitle: "Защита увеличится на 1", icon: "⌂", kind: "armor", art: "./images/shapan.webp" },
    { id: "tautai-e1", name: "Таутайлақ", subtitle: "Язык режет камень и плоть", icon: "ϟ", kind: "tautai", strength: 7, art: "./images/tautai-laq.webp", creature: "tautai" },
    { id: "hearth-e", name: "Искра Тенгри", subtitle: "Предел огня и сила топлива +1", icon: "◈", kind: "hearth", art: "./images/saksaul.webp" },
  ];
}

function ringFor(round: number) {
  if (round === 2) return secondRing();
  if (round === 3) return thirdRing();
  if (round === 4) return fourthRing();
  if (round === 5) return fifthRing();
  return firstRing();
}

const HOSTILE_KINDS: CardKind[] = ["enemy", "spirit", "zheztyrnak", "albasty", "suIyesi", "kishi", "karakurt", "zhalmauyz", "azhdaha", "buzhai", "obyr", "sorel", "tautai", "azhina", "ubbe", "kuldirgish"];

function isHostile(card: GameCard) {
  return HOSTILE_KINDS.includes(card.kind);
}

function isPerk(card: GameCard) {
  return ["weapon", "armor", "charm", "hearth"].includes(card.kind)
    || (card.kind === "event" && card.id.startsWith("tracks"));
}

function seededShuffle<T>(items: T[], seed: number) {
  const result = [...items];
  let state = seed >>> 0;
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const target = state % (index + 1);
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function mixRing(cards: GameCard[], seed: number) {
  const threats = seededShuffle(cards.filter(isHostile), seed + 17);
  const findings = seededShuffle(cards.filter((card) => !isHostile(card)), seed + 43);
  const mixed: Array<GameCard | undefined> = Array(cards.length);

  threats.forEach((card, index) => {
    const position = threats.length === 1
      ? Math.floor(cards.length / 2)
      : Math.round(index * (cards.length - 2) / (threats.length - 1));
    mixed[position] = card;
  });

  let findingIndex = 0;
  // Array.prototype.map пропускает пустые ячейки разреженного массива. Из-за
  // этого счётчик показывал 15 карт, хотя в DOM попадали только пять угроз, а
  // после ранения противника пустая позиция превращалась в undefined и роняла
  // игровой экран. Array.from проходит по каждой позиции без исключений.
  return Array.from(
    { length: cards.length },
    (_, index) => mixed[index] ?? findings[findingIndex++],
  );
}

function prepareRing(round: number, night: number) {
  // Новая ночь должна усиливать существ, но не превращать каждый бой в
  // четыре-пять одинаковых нажатий. Обычные противники рассчитаны максимум
  // на 2–3 удара с оружием, Айдаһар — на 3.
  const nightHealth = Math.min(2, Math.floor(Math.max(0, night - 1) / 3));
  const nightAttack = Math.floor(Math.max(0, night - 1) / 2);
  const prepared = ringFor(round).map((card) => {
    if (!isHostile(card)) return { ...card };
    const baseHealth = card.health ?? Math.max(5, card.strength ?? 4);
    const healthLimit = card.kind === "azhdaha" ? 12 : 9;
    const health = Math.min(healthLimit, baseHealth + nightHealth);
    return { ...card, health, maxHealth: health, strength: (card.strength ?? 4) + nightAttack, engaged: false };
  });
  return mixRing(prepared, night * 1009 + round * 97);
}

function doorRing(round: number): GameCard[] {
  const next = round < MAX_ROUNDS ? round + 1 : 0;
  const door = (side: string): GameCard => ({
    id: `exit-${round}-${side}`,
    name: next ? `Дверь в круг ${next}` : "Дверь к старухе",
    subtitle: next ? ROUND_NAMES[next] : "Покинуть последнее кольцо",
    icon: next ? String(next) : "Ⅰ",
    kind: "exit",
    art: "./images/yurt-exit.webp",
  });
  return [
    door("left"),
    { id: `omen-${round}-1`, name: "Шаги за стеной", subtitle: "Дверь уже рядом", icon: "≋", kind: "event", art: "./images/steppe-omen.webp" },
    { id: `ember-${round}`, name: "Последние угли", subtitle: "Путь требует решения", icon: "⌁", kind: "fuel", art: "./images/saksaul.webp" },
    { id: `memory-door-${round}`, name: "Тень воспоминания", subtitle: "За следующей дверью", icon: "✦", kind: "memory", art: "./images/lost-memory.webp" },
    { id: `omen-${round}-2`, name: "Стук в дверь", subtitle: "Кто-то стоит снаружи", icon: "≋", kind: "event", art: "./images/steppe-omen.webp" },
    { id: `shadow-door-${round}`, name: "Дальний силуэт", subtitle: "Не успевает приблизиться", icon: "○", kind: "spirit", strength: 4 + round, art: "./images/wandering-spirit.webp", creature: "spirit" },
    door("right"),
  ];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function cardTone(kind: CardKind) {
  if (HOSTILE_KINDS.includes(kind)) return "danger";
  if (kind === "fuel" || kind === "healing" || kind === "hearth") return "resource";
  if (kind === "memory") return "memory";
  if (kind === "exit") return "exit";
  if (kind === "weapon" || kind === "armor" || kind === "charm" || kind === "hearth") return "item";
  return "mystery";
}

function discoveryFor(card: GameCard) {
  if (card.creature) return card.creature;
  if (card.kind === "enemy") return "wolf";
  if (card.kind === "zheztyrnak") return "zheztyrnak";
  if (card.kind === "spirit" && card.name.includes("тень")) return "shadow";
  if (card.kind === "spirit") return "spirit";
  return null;
}

function forecast(card: GameCard, stats: Stats, gear: Gear, lightState: string) {
  if (lightState === "dark") return "Исход скрыт";
  if (isHostile(card)) {
    const playerDamage = stats.strength + gear.weaponDamage;
    const enemyFalls = playerDamage >= (card.health ?? 5);
    const playerFirst = stats.agility >= (card.agility ?? 2);
    const damage = enemyFalls && playerFirst ? 0 : Math.max(1, (card.strength ?? 4) - stats.defense - 2);
    return damage === 0 ? `Ваш удар ${playerDamage} · без ответа` : `Ваш удар ${playerDamage} · ответ −${damage}`;
  }
  if (card.kind === "fuel") return `Огонь увеличится на ${4 + gear.hearthBonus}`;
  if (card.kind === "hearth") return "Усилит огонь и топливо · без потерь";
  if (card.kind === "healing") return card.id === "potion-c" ? "Восстановит 4 здоровья" : "Восстановит 6 здоровья";
  if (card.kind === "weapon") return "Атака увеличится на 2 · без потерь";
  if (card.kind === "armor") return "Защита увеличится на 1 · без потерь";
  if (card.kind === "charm") return "Воля увеличится на 1 · без потерь";
  if (card.kind === "memory") return "Получите воспоминание";
  if (card.kind === "exit") return "Покинуть круг";
  if (isPerk(card)) return `${card.subtitle} · без потерь`;
  return card.subtitle;
}

function memorySeed(card: GameCard, round: number, night: number, turn: number) {
  const cardSeed = Array.from(card.id).reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return cardSeed + round * 17 + night * 29 + turn * 7;
}

function CardFace({ card, position, onChoose, prediction, disabled = false }: { card?: GameCard; position: string; onChoose?: () => void; prediction?: string; disabled?: boolean }) {
  if (!card) {
    return <div className={`game-card ${position} absent`} aria-hidden="true" />;
  }

  const content = (
    <>
      <span className="card-ornament" aria-hidden="true" />
      {card.art ? (
        <span className="card-art" aria-hidden="true"><img src={card.art} alt="" /></span>
      ) : (
        <span className={`card-mark mark-${card.kind}`} aria-hidden="true"><i>{card.icon}</i></span>
      )}
      <span className="card-copy">
        <strong>{card.name}</strong>
        <small>{isHostile(card) ? `Здоровье ${card.health}/${card.maxHealth ?? card.health} · Атака ${card.strength ?? 4}` : card.subtitle}</small>
      </span>
      {onChoose && <span className="forecast">{prediction}</span>}
    </>
  );

  if (onChoose) {
    return (
      <button disabled={disabled} className={`game-card ${position} ${cardTone(card.kind)} kind-${card.kind}`} onClick={onChoose} aria-label={`Выбрать: ${card.name}. ${card.subtitle}`}>
        {content}
      </button>
    );
  }

  return <div className={`game-card ${position} ${cardTone(card.kind)} kind-${card.kind}`}>{content}</div>;
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("menu");
  const [introIndex, setIntroIndex] = useState(0);
  const [stats, setStats] = useState<Stats>({ ...INITIAL_STATS });
  const [gear, setGear] = useState<Gear>({ ...INITIAL_GEAR });
  const [cards, setCards] = useState<GameCard[]>(prepareRing(1, 1));
  const [night, setNight] = useState(1);
  const [round, setRound] = useState(1);
  const [stepsInRing, setStepsInRing] = useState(0);
  const [turn, setTurn] = useState(0);
  const [message, setMessage] = useState("Мыстан кемпір выкладывает на кошму четыре карты.");
  const [encounteredZheztyrnak, setEncounteredZheztyrnak] = useState(false);
  const [dealChoice, setDealChoice] = useState<"kept" | "given" | null>(null);
  const [meta, setMeta] = useState<MetaProgress>(EMPTY_META);
  const [metaLoaded, setMetaLoaded] = useState(false);
  const [showBestiary, setShowBestiary] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showExitMenu, setShowExitMenu] = useState(false);
  const [tutorialStep, setTutorialStep] = useState<number | null>(null);
  const [actionEffect, setActionEffect] = useState("neutral");
  const [damageTaken, setDamageTaken] = useState(0);
  const [lastAttacker, setLastAttacker] = useState<{ name: string; art?: string; side: Side } | null>(null);
  const [musicOn, setMusicOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [audioReady, setAudioReady] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [strengthDrained, setStrengthDrained] = useState(0);
  const [roundBanner, setRoundBanner] = useState<string | null>(null);
  const [roundReport, setRoundReport] = useState<RoundReport | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [justEquipped, setJustEquipped] = useState<GearSlot | null>(null);
  const [equipmentFlight, setEquipmentFlight] = useState<EquipmentFlight | null>(null);
  const [defeatedCount, setDefeatedCount] = useState(0);
  const audioRef = useRef<AudioEngine | null>(null);
  const actionTimerRef = useRef<number | null>(null);
  const usedMemoriesRef = useRef<Set<number>>(new Set());

  function playTrack(track: HTMLAudioElement) {
    track.currentTime = 0;
    void track.play().catch(() => {
      // На мобильных звук запустится после первого касания кнопки игры.
    });
  }

  function startAmbientEvents(engine: AudioEngine) {
    if (engine.timers.length > 0) return;
    void engine.wind.play().catch(() => undefined);
    void engine.drone.play().catch(() => undefined);
    playTrack(engine.dombra);
    const schedule = (track: HTMLAudioElement, minimum: number, maximum: number) => {
      const timer = window.setTimeout(() => {
        playTrack(track);
        schedule(track, minimum, maximum);
      }, minimum + Math.random() * (maximum - minimum));
      engine.timers.push(timer);
    };
    schedule(engine.dombra, 13_000, 24_000);
    schedule(engine.wolf, 6_000, 17_000);
    scheduleDreadPulse(engine);
  }

  function scheduleDreadPulse(engine: AudioEngine) {
    const timer = window.setTimeout(() => {
      if (engine.ctx.state !== "running") return;
      const now = engine.ctx.currentTime;
      const oscillator = engine.ctx.createOscillator();
      const gain = engine.ctx.createGain();
      const filter = engine.ctx.createBiquadFilter();
      oscillator.type = "sawtooth";
      oscillator.frequency.setValueAtTime(58, now);
      oscillator.frequency.exponentialRampToValueAtTime(29, now + 3.6);
      filter.type = "lowpass";
      filter.frequency.value = 150;
      filter.Q.value = 3.4;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
      oscillator.connect(filter).connect(gain).connect(engine.master);
      oscillator.start(now);
      oscillator.stop(now + 3.7);
      scheduleDreadPulse(engine);
    }, 9_000 + Math.random() * 13_000);
    engine.timers.push(timer);
  }

  function stopAmbientEvents(engine: AudioEngine) {
    engine.timers.forEach((timer) => window.clearTimeout(timer));
    engine.timers = [];
    [engine.wind, engine.drone, engine.dombra, engine.wolf].forEach((track) => track.pause());
  }

  function ensureAudio() {
    if (audioRef.current) {
      return audioRef.current;
    }

    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = 0.82;
    master.connect(ctx.destination);

    const wind = new Audio("./audio/steppe-wind.ogg");
    const drone = new Audio("./audio/dread-drone.ogg");
    const dombra = new Audio("./audio/distant-dombra.ogg");
    const wolf = new Audio("./audio/distant-wolf.ogg");
    wind.loop = true;
    drone.loop = true;
    wind.preload = "auto";
    drone.preload = "auto";
    dombra.preload = "auto";
    wolf.preload = "auto";
    wind.volume = 0.76;
    drone.volume = 0.5;
    drone.playbackRate = 0.86;
    dombra.volume = 0.62;
    dombra.playbackRate = 0.92;
    wolf.volume = 0.72;

    audioRef.current = { ctx, master, timers: [], wind, drone, dombra, wolf };
    return audioRef.current;
  }

  async function unlockAudio() {
    const engine = ensureAudio();
    if (engine.ctx.state !== "running") await engine.ctx.resume();
    const ready = engine.ctx.state === "running";
    setAudioReady(ready);
    if (ready && musicOn) startAmbientEvents(engine);
    return ready ? engine : null;
  }

  function playPainCry(engine: AudioEngine) {
    const { ctx, master } = engine;
    const now = ctx.currentTime;
    const cryBus = ctx.createGain();
    const lowFormant = ctx.createBiquadFilter();
    const highFormant = ctx.createBiquadFilter();
    cryBus.gain.setValueAtTime(0.0001, now);
    cryBus.gain.exponentialRampToValueAtTime(0.16, now + 0.035);
    cryBus.gain.setValueAtTime(0.13, now + 0.2);
    cryBus.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    lowFormant.type = "bandpass";
    lowFormant.frequency.value = 760;
    lowFormant.Q.value = 2.8;
    highFormant.type = "bandpass";
    highFormant.frequency.value = 1280;
    highFormant.Q.value = 3.2;
    cryBus.connect(lowFormant).connect(master);
    cryBus.connect(highFormant).connect(master);

    const voice = ctx.createOscillator();
    const rasp = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibratoDepth = ctx.createGain();
    voice.type = "sawtooth";
    rasp.type = "square";
    voice.frequency.setValueAtTime(430, now);
    voice.frequency.exponentialRampToValueAtTime(175, now + 0.68);
    rasp.frequency.setValueAtTime(445, now);
    rasp.frequency.exponentialRampToValueAtTime(160, now + 0.61);
    rasp.detune.value = 11;
    vibrato.frequency.value = 8.2;
    vibratoDepth.gain.value = 21;
    vibrato.connect(vibratoDepth).connect(voice.frequency);
    voice.connect(cryBus);
    rasp.connect(cryBus);
    vibrato.start(now);
    voice.start(now);
    rasp.start(now);
    vibrato.stop(now + 0.74);
    voice.stop(now + 0.74);
    rasp.stop(now + 0.66);
  }

  function playSound(kind: "click" | "hit" | "gain" | "memory", unlockedEngine?: AudioEngine | null) {
    if (!sfxOn) return;
    if (!audioReady && !unlockedEngine) return;
    const engine = unlockedEngine ?? ensureAudio();
    const { ctx, master } = engine;
    if (kind === "hit") playPainCry(engine);
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const settings = kind === "hit"
      ? { type: "sawtooth" as OscillatorType, start: 105, end: 42, volume: 0.12, duration: 0.55 }
      : kind === "gain"
        ? { type: "sine" as OscillatorType, start: 390, end: 690, volume: 0.055, duration: 0.42 }
        : kind === "memory"
          ? { type: "triangle" as OscillatorType, start: 210, end: 330, volume: 0.05, duration: 0.62 }
          : { type: "triangle" as OscillatorType, start: 170, end: 125, volume: 0.035, duration: 0.14 };
    oscillator.type = settings.type;
    oscillator.frequency.setValueAtTime(settings.start, now);
    oscillator.frequency.exponentialRampToValueAtTime(settings.end, now + settings.duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(settings.volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + settings.duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(now);
    oscillator.stop(now + settings.duration + 0.03);
  }

  async function toggleMusic() {
    const nextValue = !musicOn;
    setMusicOn(nextValue);
    if (!nextValue) {
      if (audioRef.current) stopAmbientEvents(audioRef.current);
      return;
    }
    const engine = await unlockAudio();
    if (engine) startAmbientEvents(engine);
  }

  async function toggleSfx() {
    const nextValue = !sfxOn;
    setSfxOn(nextValue);
    if (nextValue) await unlockAudio();
  }

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("dark-steppe-meta-v12");
        if (saved) setMeta({ ...EMPTY_META, ...JSON.parse(saved) });
        const audioSaved = window.localStorage.getItem("kara-dala-audio-v1");
        if (audioSaved) {
          const preferences = JSON.parse(audioSaved) as { musicOn?: boolean; sfxOn?: boolean };
          if (typeof preferences.musicOn === "boolean") setMusicOn(preferences.musicOn);
          if (typeof preferences.sfxOn === "boolean") setSfxOn(preferences.sfxOn);
        }
        if (!window.localStorage.getItem("kara-dala-rules-seen-v1")) setShowRules(true);
      } catch {
        // Повреждённое локальное сохранение не должно мешать запуску игры.
      }
      setMetaLoaded(true);
    }, 0);
    return () => {
      window.clearTimeout(restoreTimer);
      if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
      if (!audioRef.current) return;
      stopAmbientEvents(audioRef.current);
      void audioRef.current.ctx.close();
    };
  }, []);

  useEffect(() => {
    if (!metaLoaded) return;
    window.localStorage.setItem("dark-steppe-meta-v12", JSON.stringify(meta));
  }, [meta, metaLoaded]);

  useEffect(() => {
    if (!metaLoaded) return;
    window.localStorage.setItem("kara-dala-audio-v1", JSON.stringify({ musicOn, sfxOn }));
  }, [musicOn, sfxOn, metaLoaded]);

  const fireRatio = stats.maxFire > 0 ? stats.fire / stats.maxFire : 0;
  const lightState = fireRatio >= 0.7 ? "bright" : fireRatio >= 0.35 ? "weak" : stats.fire > 0 ? "embers" : "dark";
  const nightTransition = NIGHT_TRANSITIONS[(Math.max(2, night) - 2) % NIGHT_TRANSITIONS.length];
  const tableCards = cards.slice(0, 4);
  const reserveCount = Math.max(0, cards.length - tableCards.length);
  const discoveredCount = meta.discovered.length;

  const statusText = useMemo(() => {
    if (lightState === "bright") return "Яркий огонь раскрывает свойства карт";
    if (lightState === "weak") return "Слабый огонь скрывает дальние карты";
    if (lightState === "embers") return "Остались угли — Воля ослаблена";
    return "Полная темнота наносит урон каждый ход";
  }, [lightState]);

  const dealerMood = useMemo(() => {
    if (lightState === "bright") return "Хозяйка юрты";
    if (lightState === "weak") return "Старуха наблюдает";
    if (lightState === "embers") return "Её лицо меняется";
    return "Она смотрит из темноты";
  }, [lightState]);

  function startNight(targetNight: number) {
    const maxHealth = INITIAL_STATS.maxHealth + meta.legacyBonus;
    setStats({ ...INITIAL_STATS, health: maxHealth, maxHealth });
    setGear({ ...INITIAL_GEAR });
    setNight(targetNight);
    setCards(prepareRing(1, targetNight));
    setRound(1);
    setStepsInRing(0);
    setTurn(0);
    setMessage("Мыстан кемпір выкладывает на кошму четыре карты.");
    setEncounteredZheztyrnak(false);
    setDealChoice(null);
    setActionEffect("neutral");
    setDamageTaken(0);
    setLastAttacker(null);
    setStrengthDrained(0);
    setIsResolving(false);
    setRoundBanner(null);
    setRoundReport(null);
    setSelectedCardId(null);
    setJustEquipped(null);
    setEquipmentFlight(null);
    setDefeatedCount(0);
    const tutorialSeen = typeof window !== "undefined" && window.localStorage.getItem("kara-dala-tutorial-v1");
    setTutorialStep(targetNight === 1 && !tutorialSeen ? 0 : null);
    setPhase("play");
  }

  function resetRun() {
    startNight(night);
  }

  async function beginStory() {
    const engine = await unlockAudio();
    playSound("memory", engine);
    const targetNight = meta.nights + 1;
    setNight(targetNight);
    if (targetNight === 1) {
      setIntroIndex(0);
      setPhase("intro");
    } else {
      setPhase("nightIntro");
    }
  }

  function closeRules() {
    setShowRules(false);
    window.localStorage.setItem("kara-dala-rules-seen-v1", "true");
  }

  function advanceTutorial() {
    if (tutorialStep === null) return;
    if (tutorialStep >= TUTORIAL_STEPS.length - 1) {
      setTutorialStep(null);
      window.localStorage.setItem("kara-dala-tutorial-v1", "true");
      return;
    }
    setTutorialStep((value) => value === null ? null : value + 1);
  }

  function skipTutorial() {
    setTutorialStep(null);
    window.localStorage.setItem("kara-dala-tutorial-v1", "true");
  }

  function advanceRound() {
    if (!roundReport) return;
    const nextRound = roundReport.nextRound;
    setRound(nextRound);
    setStepsInRing(0);
    setCards(prepareRing(nextRound, night));
    setStats((value) => ({ ...value, strength: value.strength + strengthDrained }));
    setStrengthDrained(0);
    setMessage(`Круг ${nextRound} из ${MAX_ROUNDS}: «${ROUND_NAMES[nextRound]}». В темноте слышно новое существо.`);
    setRoundReport(null);
    setRoundBanner(null);
    setIsResolving(false);
  }

  function nextIntro() {
    playSound("click");
    if (introIndex < INTRO_LINES.length - 1) {
      setIntroIndex((value) => value + 1);
    } else {
      startNight(night);
    }
  }

  function resolveCard(card: GameCard, cardIndex: number) {
    if (phase !== "play" || isResolving) return;
    setIsResolving(true);
    setSelectedCardId(card.id);
    const doorIsOpen = cards.some((currentCard) => currentCard.kind === "exit");
    const side: Side = cardIndex < Math.ceil(cards.length / 2) ? "left" : "right";

    const discovery = discoveryFor(card);
    if (discovery && !meta.discovered.includes(discovery)) {
      setMeta((value) => ({ ...value, discovered: [...value.discovered, discovery] }));
    }

    const nextStats = { ...stats };
    const nextGear = { ...gear };
    let nextCards = cards.filter((_, index) => index !== cardIndex);
    let result = "Степь молчит.";
    let defeated = true;

    // Перки — это награда за выбор карты. Они усиливают Путника и не должны
    // одновременно наказывать его расходом огня или здоровья.
    if (card.kind !== "exit" && !isPerk(card)) {
      nextStats.fire = clamp(nextStats.fire - 1, 0, nextStats.maxFire);
    }

    if (isHostile(card)) {
      const playerDamage = nextStats.strength + nextGear.weaponDamage;
      const remainingHealth = Math.max(0, (card.health ?? 5) - playerDamage);
      defeated = remainingHealth === 0;
      const playerFirst = nextStats.agility >= (card.agility ?? 2);
      const canAnswer = !defeated || !playerFirst;
      const enemyDamage = canAnswer
        ? card.kind === "tautai"
          ? Math.max(2, (card.strength ?? 4) - 2)
          : Math.max(1, (card.strength ?? 4) - nextStats.defense - 2)
        : 0;
      nextStats.health -= enemyDamage;
      let nextEnemyStrength = card.strength;

      result = defeated
        ? `${card.name} повержен. Путник наносит ${playerDamage} урона${enemyDamage ? ` и получает в ответ ${enemyDamage}` : " — ответного удара нет"}.`
        : `${card.name}: осталось ${remainingHealth} здоровья. Путник наносит ${playerDamage} и получает в ответ ${enemyDamage}. Нажмите ещё раз, чтобы продолжить бой.`;

      if (card.kind === "spirit" && canAnswer && stats.fire < 9) {
        nextStats.fire = clamp(nextStats.fire - 1, 0, nextStats.maxFire);
        result += " Дух гасит 1 огонь.";
      }
      if (card.kind === "zheztyrnak") {
        setEncounteredZheztyrnak(true);
        if (canAnswer && !nextGear.hasTumar) result += " Медные когти пробивают защиту.";
      }
      if (card.kind === "albasty" && canAnswer && !card.engaged) {
        if (nextGear.hasTumar) {
          result += " Тұмар не даёт ей добраться до сердца.";
        } else {
          nextStats.strength = Math.max(1, nextStats.strength - 1);
          setStrengthDrained((value) => value + 1);
          result += " Албасты садится Путнику на грудь и высасывает силу: Сила −1 до конца круга.";
        }
      }
      if (card.kind === "suIyesi" && canAnswer) {
        nextStats.fire = clamp(nextStats.fire - (stats.fire >= 7 ? 1 : 2), 0, nextStats.maxFire);
        result += " Су иесі тянет тепло в чёрную воду.";
      }
      if (card.kind === "kishi" && canAnswer) result += nextStats.agility >= 3 ? " Второе лицо замечено вовремя." : " Второе лицо кусает со спины.";
      if (card.kind === "karakurt" && canAnswer) {
        nextStats.fire = clamp(nextStats.fire - 1, 0, nextStats.maxFire);
        result += " Яд забирает 1 огонь.";
      }
      if (card.kind === "buzhai" && canAnswer && !card.engaged) {
        nextStats.will = Math.max(1, nextStats.will - 1);
        result += " Бөжәй хватает Путника когтями; страх отнимает 1 Волю до конца ночи.";
      }
      if (card.kind === "obyr" && canAnswer) {
        nextStats.fire = clamp(nextStats.fire - 1, 0, nextStats.maxFire);
        result += " Огненный Обыр вылетает из тела носителя и высасывает тепло: Огонь −1.";
      }
      if (card.kind === "sorel" && canAnswer) {
        if (encounteredZheztyrnak) {
          nextStats.health -= 1;
          result += " Сөрел узнаёт след Жезтырнақ и наносит ещё 1 урон, мстя за неё.";
        } else {
          result += " Сөрел ищет ту, за кем пришёл, и атакует вполсилы.";
        }
      }
      if (card.kind === "tautai" && canAnswer) result += " Язык Таутайлака режет поверх шапана и не учитывает Защиту.";
      if (card.kind === "azhina" && canAnswer) {
        nextEnemyStrength = (card.strength ?? 4) + 1;
        result += " Ажына вырастает: её Атака увеличивается на 1.";
      }
      if (card.kind === "ubbe" && canAnswer) {
        nextStats.fire = clamp(nextStats.fire - 2, 0, nextStats.maxFire);
        result += " Үббе тянет Путника на дно: Огонь −2.";
      }
      if (card.kind === "kuldirgish" && canAnswer && !card.engaged) {
        nextStats.agility = Math.max(1, nextStats.agility - 1);
        result += " Күлдіргіш сбивает дыхание смехом: Проворство −1 до конца ночи.";
      }
      if (card.kind === "zhalmauyz" && canAnswer && !card.engaged && nextStats.memory > 0) {
        nextStats.memory -= 1;
        result += " Жалмауыз пожирает одно воспоминание вместо плоти.";
      } else if (card.kind === "zhalmauyz" && canAnswer && !card.engaged) {
        nextStats.health -= 2;
        result += " Жалмауыз не находит памяти и пытается проглотить Путника: ещё −2 здоровья.";
      }
      if (card.kind === "azhdaha" && canAnswer) {
        const fireLoss = stats.fire >= 8 ? 1 : 2;
        nextStats.fire = clamp(nextStats.fire - fireLoss, 0, nextStats.maxFire);
        result += ` Вихрь Айдаһара гасит ${fireLoss} огонь.`;
      }

      if (!defeated) {
        const woundedCard = { ...card, health: remainingHealth, strength: nextEnemyStrength, engaged: true };
        nextCards = [...cards];
        nextCards[cardIndex] = woundedCard;
      }
    }

    if (card.kind === "fuel") {
      const fireGain = 4 + nextGear.hearthBonus;
      nextStats.fire = clamp(nextStats.fire + fireGain, 0, nextStats.maxFire);
      result = `Топливо вспыхивает. Огонь становится ярче: +${fireGain}.`;
    }

    if (card.kind === "hearth") {
      nextGear.hearth = card.name;
      nextGear.hearthBonus = Math.min(3, nextGear.hearthBonus + 1);
      nextStats.maxFire = Math.min(18, nextStats.maxFire + 1);
      nextStats.fire = clamp(nextStats.fire + 3, 0, nextStats.maxFire);
      setJustEquipped("hearth");
      result = `${card.name} занимает слот очага. Предел огня +1, сила топлива +1, огонь +3.`;
    }

    if (card.kind === "healing") {
      const restored = Math.min(card.id === "potion-c" ? 4 : 6, nextStats.maxHealth - nextStats.health);
      nextStats.health += restored;
      result = restored > 0 ? `Путник восстанавливает ${restored} жизни.` : "Сосуд сохранён не был: здоровье уже полное.";
    }

    if (card.kind === "weapon") {
      nextGear.weapon = card.name;
      nextGear.weaponDamage = 2;
      setJustEquipped("weapon");
      result = `${card.name} надет в слот оружия. Сила удара +2.`;
    }

    if (card.kind === "charm") {
      nextGear.charm = card.name;
      nextGear.hasTumar = true;
      nextStats.will += 1;
      setJustEquipped("charm");
      result = `${card.name} защищает разум. Воля +1.`;
    }

    if (card.kind === "armor") {
      nextGear.armor = card.name;
      nextStats.defense += 1;
      setJustEquipped("armor");
      result = `${card.name} надет в слот доспеха. Защита +1.`;
    }

    if (card.kind === "memory") {
      nextStats.memory += 1;
      let memoryIndex = memorySeed(card, round, night, turn) % MEMORY_FRAGMENTS.length;
      if (usedMemoriesRef.current.size >= MEMORY_FRAGMENTS.length) usedMemoriesRef.current.clear();
      while (usedMemoriesRef.current.has(memoryIndex)) memoryIndex = (memoryIndex + 1) % MEMORY_FRAGMENTS.length;
      usedMemoriesRef.current.add(memoryIndex);
      const fragment = MEMORY_FRAGMENTS[memoryIndex];
      result = `Воспоминание — «${fragment.title}». ${fragment.text}`;
    }

    if (card.kind === "event") {
      if (card.id.startsWith("tracks")) {
        nextStats.agility += 1;
        result = "Следы учат читать движение степи. Проворство +1.";
      } else if (nextStats.will >= 2 || nextGear.hasTumar) {
        result = "Путник не отвечает голосу. Тот затихает за войлоком.";
      } else {
        nextStats.fire = clamp(nextStats.fire - 2, 0, nextStats.maxFire);
        result = "Путник оборачивается на голос. За спиной никого. Огонь −2.";
      }
    }

    if (nextStats.fire === 0 && card.kind !== "fuel" && card.kind !== "exit" && !isPerk(card)) {
      nextStats.health -= 1;
      result += " Холод полной темноты отнимает ещё 1 жизнь.";
    }

    const healthLost = Math.max(0, stats.health - nextStats.health);
    const effect = healthLost > 0
      ? "hit"
      : card.kind === "memory"
        ? "memory"
        : card.kind === "fuel" || card.kind === "hearth" || card.kind === "healing" || card.kind === "weapon" || card.kind === "armor" || card.kind === "charm"
          ? "gain"
          : "neutral";
    if (isHostile(card) && defeated) setDefeatedCount((value) => value + 1);
    if (["weapon", "charm", "armor", "hearth", "fuel", "memory", "healing"].includes(card.kind)) {
      setEquipmentFlight({
        kind: card.kind as EquipmentFlight["kind"],
        art: card.art,
        icon: card.icon,
      });
    }
    setDamageTaken(healthLost);
    setActionEffect(effect);
    setLastAttacker(healthLost > 0 ? { name: card.name, art: card.art, side } : null);
    playSound(effect === "hit" ? "hit" : effect === "gain" ? "gain" : effect === "memory" ? "memory" : "click");
    if (healthLost > 0 && "vibrate" in navigator) navigator.vibrate([45, 35, 70]);

    setTurn((value) => value + 1);
    setStats(nextStats);
    setGear(nextGear);
    setMessage(result);

    actionTimerRef.current = window.setTimeout(() => {
      setSelectedCardId(null);
      setJustEquipped(null);
      setEquipmentFlight(null);
      if (nextStats.health <= 0) {
        setCards(nextCards);
        setPhase("dead");
        setIsResolving(false);
        return;
      }

      if (card.kind === "exit") {
        setCards(nextCards);
        if (round < MAX_ROUNDS) {
          setRoundReport({ completedRound: round, nextRound: round + 1 });
          setIsResolving(false);
        } else {
          setRoundBanner(`Ночь ${night} пройдена`);
          window.setTimeout(() => {
            setRoundBanner(null);
            setPhase("deal");
            setIsResolving(false);
          }, 1000);
        }
        return;
      }

      if (isHostile(card) && !defeated) {
        setCards(nextCards);
        setIsResolving(false);
        return;
      }

      const nextSteps = stepsInRing + 1;
      setStepsInRing(nextSteps);
      if (doorIsOpen) {
        // После появления дверей оставшиеся карты должны уходить из колоды,
        // а не заменяться новым одинаковым набором из семи карт на каждом ходу.
        setCards(nextCards);
      } else if (nextSteps >= RING_STEP_LIMIT || nextCards.length <= 7) {
        setCards(doorRing(round));
        setMessage(`${result} Кольцо содрогается: по обе стороны открываются двери.`);
      } else {
        setCards(nextCards);
      }
      setIsResolving(false);
    }, 900);
  }

  function chooseDeal(choice: "kept" | "given") {
    playSound("memory");
    setDealChoice(choice);
    setMeta((value) => ({
      ...value,
      nights: value.nights + 1,
      legacyBonus: choice === "given" ? Math.min(6, value.legacyBonus + 2) : value.legacyBonus,
      keptMemories: value.keptMemories + (choice === "kept" ? stats.memory : 0),
      givenMemories: value.givenMemories + (choice === "given" ? stats.memory : 0),
    }));
    if (choice === "given") {
      setStats((value) => ({ ...value, memory: 0, maxHealth: value.maxHealth + 2, health: Math.min(value.health + 2, value.maxHealth + 2) }));
    }
    setPhase("complete");
  }

  function beginNextNight() {
    setNight((value) => value + 1);
    setPhase("nightIntro");
  }

  const bestiaryOverlay = showBestiary && (
    <div className="overlay bestiary-overlay" role="dialog" aria-modal="true" aria-labelledby="bestiary-title">
      <div className="modal-panel bestiary-panel">
        <p className="eyebrow">Предания степи</p>
        <h2 id="bestiary-title">Открыто {discoveredCount} из {BESTIARY.length}</h2>
        <div className="bestiary-list">
          {BESTIARY.map((entry) => {
            const unlocked = meta.discovered.includes(entry.id);
            return (
              <article className={unlocked ? "bestiary-entry unlocked" : "bestiary-entry locked"} key={entry.id}>
                <span className="bestiary-mark" aria-hidden="true">{unlocked ? entry.mark : "?"}</span>
                <div>
                  <h3>{unlocked ? entry.name : "Неизвестное существо"}</h3>
                  <p>{unlocked ? entry.description : "Встретьте его в Мрачной степи, чтобы открыть запись."}</p>
                </div>
              </article>
            );
          })}
        </div>
        <button className="secondary-action" onClick={() => setShowBestiary(false)}>Закрыть</button>
      </div>
    </div>
  );

  const rulesOverlay = showRules && (
    <div className="overlay rules-overlay" role="dialog" aria-modal="true" aria-labelledby="rules-title">
      <div className="modal-panel rules-panel">
        <p className="eyebrow">Қара Дала</p>
        <h2 id="rules-title">Как пережить ночь</h2>
        <p className="rules-goal">Пройдите 5 кругов, сохраните огонь и выйдите из юрты до рассвета.</p>
        <div className="rules-grid">
          {RULES.map((rule) => (
            <article className="rule-item" key={rule.title}>
              <span aria-hidden="true">{rule.icon}</span>
              <div><h3>{rule.title}</h3><p>{rule.text}</p></div>
            </article>
          ))}
        </div>
        <button className="primary-action" onClick={closeRules}>Понятно</button>
      </div>
    </div>
  );

  if (phase === "menu") {
    return (
      <main className="game-shell title-screen">
        <div className="title-art" aria-hidden="true"><img src="./images/traveler.webp" alt="" /></div>
        <div className="steppe-horizon" aria-hidden="true"><span /><span /><span /></div>
        <section className="title-panel">
          <p className="eyebrow">Дала ұмытпайды</p>
          <h1>Қара Дала</h1>
          <p className="ru-title">Мрачная степь</p>
          <div className="title-symbol" aria-hidden="true"><span /></div>
          <p className="title-lead">Пройдите 5 кругов, сохраните огонь и выйдите из юрты до рассвета.</p>
          <div className="menu-actions">
            <button className="primary-action" onClick={beginStory}>Начать ночь {meta.nights + 1}</button>
            <button className="secondary-action rules-button" onClick={() => setShowRules(true)}>Как играть</button>
            <button className="secondary-action" onClick={() => setShowBestiary(true)}>Предания · {discoveredCount}/{BESTIARY.length}</button>
            <div className="audio-menu" aria-label="Настройки звука">
              <button className={`secondary-action ${musicOn ? "active" : ""}`} onClick={toggleMusic}>Музыка {musicOn ? "вкл" : "выкл"}</button>
              <button className={`secondary-action ${sfxOn ? "active" : ""}`} onClick={toggleSfx}>Звуки {sfxOn ? "вкл" : "выкл"}</button>
            </div>
          </div>
          {meta.nights > 0 && <p className="meta-line">Пройдено ночей: {meta.nights} · постоянная жизнь: +{meta.legacyBonus}</p>}
          <p className="prototype-label">Игровой прототип · версия 2.4</p>
        </section>
        {bestiaryOverlay}
        {rulesOverlay}
      </main>
    );
  }

  if (phase === "intro") {
    return (
      <main className="game-shell story-screen">
        <div className="yurt-background" aria-hidden="true"><img src="./images/yurt-interior.webp" alt="" /></div>
        <section className="dialog-panel">
          <div className="witch-portrait" aria-hidden="true"><img src="./images/mystan-kempir.webp" alt="" /></div>
          <p className="speaker">Незнакомая старуха</p>
          <p className="dialog-text">{INTRO_LINES[introIndex]}</p>
          <div className="story-progress" aria-label={`Фрагмент ${introIndex + 1} из ${INTRO_LINES.length}`}>
            {INTRO_LINES.map((_, index) => <span key={index} className={index <= introIndex ? "active" : ""} />)}
          </div>
          <button className="primary-action" onClick={nextIntro}>{introIndex === INTRO_LINES.length - 1 ? "Подойти к огню" : "Слушать"}</button>
        </section>
      </main>
    );
  }

  if (phase === "nightIntro") {
    return (
      <main className="game-shell story-screen night-screen">
        <div key={nightTransition.art} className="yurt-background night-transition-art" aria-hidden="true"><img src={nightTransition.art} alt="" /></div>
        <section className="dialog-panel night-panel">
          <p className="eyebrow">Ночь {night}</p>
          <h1>{nightTransition.title}</h1>
          <p className="dialog-text">{nightTransition.text}</p>
          <button className="primary-action" onClick={() => startNight(night)}>Войти в первый круг</button>
        </section>
      </main>
    );
  }

  return (
    <main
      className={`game-shell play-screen light-${lightState}`}
      style={{ "--fire-level": stats.maxFire > 0 ? stats.fire / stats.maxFire : 0 } as CSSProperties}
    >
      <section className={`game-frame ${damageTaken > 0 ? "is-hit" : ""} ${isResolving ? "is-resolving" : ""}`} aria-label="Игровой экран Қара Дала">
        <div className="yurt-background play-yurt" aria-hidden="true"><img src="./images/yurt-interior.webp" alt="" /></div>
        <div key={turn} className={`turn-flash flash-${actionEffect}`} aria-hidden="true" />
        {damageTaken > 0 && lastAttacker?.art && (
          <div key={`lunge-${turn}`} className={`attack-lunge from-${lastAttacker.side}`} aria-hidden="true">
            <img src={lastAttacker.art} alt="" />
            <strong>{lastAttacker.name}</strong>
          </div>
        )}
        {damageTaken > 0 && <div key={`slashes-${turn}`} className="damage-slashes" aria-hidden="true"><i /><i /><i /></div>}
        {damageTaken > 0 && <div key={`damage-${turn}`} className="damage-number" aria-hidden="true">−{damageTaken}<small>здоровья</small></div>}
        {equipmentFlight && (
          <div key={`${turn}-${equipmentFlight.kind}`} className={`equipment-flight flight-${equipmentFlight.kind}`} aria-hidden="true">
            {equipmentFlight.art ? <img src={equipmentFlight.art} alt="" /> : <span>{equipmentFlight.icon}</span>}
          </div>
        )}
        {roundBanner && <div className="round-transition" role="status"><small>Ночь {night}</small><strong>{roundBanner}</strong></div>}
        <header className="hud">
          <div key={`health-${turn}`} className={`hud-item health ${damageTaken > 0 ? "health-hit" : ""}`}><span className="hud-icon">♥</span><strong>{Math.max(0, stats.health)}</strong><small>/{stats.maxHealth}</small></div>
          <div className="hud-item memory"><span className="hud-icon">✦</span><strong>{stats.memory}</strong></div>
        </header>

        <div className="round-line">
          <span>Ночь {night} · Круг {round}/{MAX_ROUNDS} · до рассвета {MAX_ROUNDS - round + 1}</span>
          <span className="round-actions">
            <button className="journal-button menu-button" onClick={() => setShowExitMenu(true)} aria-label="Выйти в главное меню">☰ Меню</button>
            <button className={`journal-button sound-state ${musicOn && audioReady ? "sound-playing" : ""}`} onClick={toggleMusic} aria-label="Переключить музыку">♫ {musicOn ? "ВКЛ" : "ВЫКЛ"}</button>
            <button className={`journal-button sound-state ${sfxOn ? "sound-playing" : ""}`} onClick={toggleSfx} aria-label="Переключить игровые звуки">SFX {sfxOn ? "ВКЛ" : "ВЫКЛ"}</button>
            <button className="journal-button help-button" onClick={() => setShowRules(true)} aria-label="Открыть правила игры">?</button>
            <button className="journal-button" onClick={() => setShowBestiary(true)} aria-label={`Открыть предания, открыто ${discoveredCount} из ${BESTIARY.length}`}>Предания {discoveredCount}/{BESTIARY.length}</button>
          </span>
        </div>

        <section className="dealer-scene" aria-label="Мыстан кемпір за игровым столом">
          <img src="./images/mystan-kempir.webp" alt="" aria-hidden="true" />
          <div className="dealer-shade" aria-hidden="true" />
          <div className="witch-terror" aria-hidden="true"><i /><i /><b /></div>
          <div className="dealer-name"><small>{dealerMood}</small><strong>Мыстан кемпір</strong></div>
          <div className="hearth dealer-hearth real-hearth" aria-label={`Костёр. Огонь: ${stats.fire} из ${stats.maxFire}`}>
            <img className="bonfire-image" src="./images/real-bonfire-cutout.png" alt="" aria-hidden="true" />
            <span className="fire-sparks" aria-hidden="true"><i /><i /><i /><i /></span>
            <span className="fire-caption"><strong>{stats.fire}</strong><small>/{stats.maxFire} · огонь</small></span>
            <span className="hearth-meter" aria-hidden="true"><i /></span>
          </div>
          <div className={`draw-pile ${reserveCount === 0 ? "empty" : ""}`} aria-label={`В закрытой колоде ${reserveCount} карт`}>
            <i /><i /><i />
            <strong>{reserveCount}</strong>
            <small>в колоде</small>
          </div>
        </section>

        <p key={`message-${turn}`} className="event-message" aria-live="polite">{message}</p>

        <section className={`card-table-zone ${damageTaken > 0 ? "ring-hit" : ""}`} aria-label="Четыре открытые карты">
          <div className="table-heading">
            <strong>Карты на кошме</strong>
            <span>{cards.length} осталось</span>
          </div>
          <div className="card-table">
            {Array.from({ length: 4 }, (_, index) => {
              const card = tableCards[index];
              return card ? (
                <CardFace
                  key={card.id}
                  card={card}
                  position={`table-card ${selectedCardId === card.id ? "selected-card" : ""}`}
                  disabled={isResolving}
                  prediction={forecast(card, stats, gear, lightState)}
                  onChoose={() => resolveCard(card, index)}
                />
              ) : <div key={`empty-${index}`} className="empty-table-slot"><span>✦</span></div>;
            })}
          </div>
        </section>

        <section className="player-board" aria-label="Путник и его снаряжение">
          <div key={gear.weapon} className={`equipment-slot ${gear.weaponDamage > 0 ? "equipped" : ""} ${justEquipped === "weapon" ? "just-equipped" : ""}`}>
            <small>Оружие</small>
            {gear.weaponDamage > 0 ? <img src="./images/traveler-knife.webp" alt="" aria-hidden="true" /> : <span>╱</span>}
            <strong>{gear.weapon}</strong>
            {gear.weaponDamage > 0 && <b>Сила +{gear.weaponDamage}</b>}
          </div>
          <div key={gear.hearth} className={`equipment-slot hearth-slot ${gear.hearthBonus > 0 ? "equipped" : ""} ${justEquipped === "hearth" ? "just-equipped" : ""}`}>
            <small>Очаг</small>
            {gear.hearthBonus > 0 ? <img src="./images/saksaul.webp" alt="" aria-hidden="true" /> : <span>◈</span>}
            <strong>{gear.hearth}</strong>
            {gear.hearthBonus > 0 && <b>Топливо +{gear.hearthBonus}</b>}
          </div>
          <div className="traveler-card game-card player-card">
            <span className="traveler-art" aria-hidden="true"><img src="./images/traveler.webp" alt="" /></span>
            {(gear.weaponDamage > 0 || gear.armor !== INITIAL_GEAR.armor) && (
              <span className="worn-gear" aria-label="Надетое снаряжение">
                {gear.weaponDamage > 0 && <i>╱</i>}
                {gear.armor !== INITIAL_GEAR.armor && <i>⌂</i>}
              </span>
            )}
            <span className="card-copy"><strong>Путник</strong><small>{statusText}</small></span>
          </div>
          <div key={gear.charm} className={`equipment-slot ${gear.hasTumar ? "equipped" : ""} ${justEquipped === "charm" ? "just-equipped" : ""}`}>
            <small>Тұмар</small>
            {gear.hasTumar ? <img src="./images/tumar.webp" alt="" aria-hidden="true" /> : <span>◇</span>}
            <strong>{gear.charm}</strong>
            {gear.hasTumar && <b>Воля +1</b>}
          </div>
          <div key={gear.armor} className={`equipment-slot armor-slot ${gear.armor !== INITIAL_GEAR.armor ? "equipped" : ""} ${justEquipped === "armor" ? "just-equipped" : ""}`}>
            <small>Шапан</small>
            <img src="./images/shapan.webp" alt="" aria-hidden="true" />
            <strong>{gear.armor}</strong>
            {gear.armor !== INITIAL_GEAR.armor && <b>Защита +1</b>}
          </div>
        </section>

        <section className="attributes" aria-label="Характеристики Путника">
          <span>Сила <strong>{stats.strength + gear.weaponDamage}</strong></span>
          <span>Защита <strong>{stats.defense}</strong></span>
          <span>Проворство <strong>{stats.agility}</strong></span>
          <span>Воля <strong>{stats.will}</strong></span>
          <span className={`fire-attribute fire-${lightState}`} aria-label={`Огонь ${stats.fire} из ${stats.maxFire}`}>
            Огонь
            <strong><i>♨</i>{stats.fire}<small>/{stats.maxFire}</small></strong>
          </span>
        </section>

        {tutorialStep !== null && (
          <aside className={`tutorial-tip tutorial-${TUTORIAL_STEPS[tutorialStep].target}`} role="dialog" aria-label="Обучение первой партии">
            <div className="tutorial-progress" aria-hidden="true">
              {TUTORIAL_STEPS.map((_, index) => <i key={index} className={index <= tutorialStep ? "active" : ""} />)}
            </div>
            <small>Подсказка {tutorialStep + 1}/{TUTORIAL_STEPS.length}</small>
            <h2>{TUTORIAL_STEPS[tutorialStep].title}</h2>
            <p>{TUTORIAL_STEPS[tutorialStep].text}</p>
            <div className="tutorial-actions">
              <button onClick={skipTutorial}>Пропустить</button>
              <button className="primary-action" onClick={advanceTutorial}>{tutorialStep === TUTORIAL_STEPS.length - 1 ? "Начать игру" : "Далее"}</button>
            </div>
          </aside>
        )}

        {roundReport && (
          <div className="overlay round-report-overlay" role="dialog" aria-modal="true" aria-labelledby="round-report-title">
            <div className="modal-panel round-report-panel">
              <div className="round-door-art" aria-hidden="true"><img src="./images/yurt-exit.webp" alt="" /></div>
              <p className="eyebrow">До рассвета {MAX_ROUNDS - roundReport.completedRound} круга</p>
              <h2 id="round-report-title">Круг {roundReport.completedRound} пройден</h2>
              <p>Дверь закрылась за спиной. Мыстан кемпір уже выкладывает новую кошму.</p>
              <div className="run-summary round-stats">
                <span>Здоровье <strong>{Math.max(0, stats.health)}/{stats.maxHealth}</strong></span>
                <span>Огонь <strong>{stats.fire}/{stats.maxFire}</strong></span>
                <span>Память <strong>{stats.memory}</strong></span>
                <span>Побеждено <strong>{defeatedCount}</strong></span>
              </div>
              <button className="primary-action" onClick={advanceRound}>Войти в круг {roundReport.nextRound}</button>
            </div>
          </div>
        )}

        {phase === "dead" && (
          <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="death-title">
            <div className="modal-panel death-panel">
              <p className="eyebrow">Мыстан кемпір</p>
              <h2 id="death-title">Ты уже однажды умер</h2>
              <p>Чего тебе бояться теперь? Очаг всё ещё ждёт тебя.</p>
              <button className="primary-action" onClick={resetRun}>Проснуться у огня</button>
            </div>
          </div>
        )}

        {phase === "deal" && (
          <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="deal-title">
            <div className="modal-panel deal-panel">
              <div className="witch-small" aria-hidden="true"><img src="./images/mystan-kempir.webp" alt="" /></div>
              <p className="eyebrow">Мыстан кемпір</p>
              <h2 id="deal-title">Оставь мне ненужную память</h2>
              <p>{stats.memory > 0 ? "Старуха протягивает руку к найденным воспоминаниям." : "Ты пришёл без воспоминаний. Старуха всё равно улыбается."}</p>
              <div className="deal-actions">
                <button className="deal-button" onClick={() => chooseDeal("kept")}>
                  <strong>Сохранить память</strong><span>Не получить усиление</span>
                </button>
                <button className="deal-button dangerous" onClick={() => chooseDeal("given")} disabled={stats.memory === 0}>
                  <strong>Отдать старухе</strong><span>+2 к максимальной жизни</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === "complete" && (
          <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="complete-title">
            <div className="modal-panel complete-panel">
              <p className="eyebrow">Ночь {night} завершена</p>
              <h2 id="complete-title">Степь помнит</h2>
              <p>{dealChoice === "kept" ? "Путник сохранил обрывки прошлого. Старуха впервые перестала улыбаться." : "Воспоминания исчезли. Лицо старухи стало немного моложе."}</p>
              <div className="run-summary">
                <span>Здоровье <strong>{Math.max(0, stats.health)}/{stats.maxHealth}</strong></span>
                <span>Огонь <strong>{stats.fire}/{stats.maxFire}</strong></span>
                <span>Ходов <strong>{turn}</strong></span>
                <span>Побеждено <strong>{defeatedCount}</strong></span>
                <span>Память <strong>{stats.memory}</strong></span>
                <span>Предания <strong>{discoveredCount}/{BESTIARY.length}</strong></span>
              </div>
              <div className="complete-actions">
                <button className="primary-action" onClick={beginNextNight}>Продолжить путь</button>
                <button className="secondary-action" onClick={() => setPhase("menu")}>Вернуться в меню</button>
              </div>
            </div>
          </div>
        )}
        {showExitMenu && (
          <div className="overlay exit-menu-overlay" role="dialog" aria-modal="true" aria-labelledby="exit-menu-title">
            <div className="modal-panel exit-menu-panel">
              <p className="eyebrow">Текущая ночь</p>
              <h2 id="exit-menu-title">Выйти в главное меню?</h2>
              <p>Текущая партия закончится. Открытые предания и пройденные ночи сохранятся.</p>
              <div className="exit-menu-actions">
                <button className="secondary-action" onClick={() => setShowExitMenu(false)}>Остаться у огня</button>
                <button className="primary-action" onClick={() => {
                  setShowExitMenu(false);
                  setShowRules(false);
                  setShowBestiary(false);
                  setTutorialStep(null);
                  setRoundReport(null);
                  setPhase("menu");
                }}>Выйти в меню</button>
              </div>
            </div>
          </div>
        )}
        {bestiaryOverlay}
        {rulesOverlay}
      </section>
    </main>
  );
}
