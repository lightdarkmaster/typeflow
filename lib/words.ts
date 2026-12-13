import type { TestConfig, WordCategory } from "@/types/typing";

const COMMON_WORDS = [
  "the","be","to","of","and","a","in","that","have","i","it","for","not","on","with","he","as","you","do","at",
  "this","but","his","by","from","they","we","say","her","she","or","an","will","my","one","all","would","there","their","what",
  "so","up","out","if","about","who","get","which","go","me","when","make","can","like","time","no","just","him","know","take",
  "people","into","year","your","good","some","could","them","see","other","than","then","now","look","only","come","its","over","think","also",
  "back","after","use","two","how","our","work","first","well","way","even","new","want","because","any","these","give","day","most","us",
  "is","are","was","were","been","had","did","has","may","should","very","much","still","own","too","under","last","never","place","same",
  "home","small","found","long","great","where","why","help","through","line","right","left","old","move","try","kind","hand","again","off","turn",
  "play","spell","air","away","house","point","page","letter","answer","school","grow","study","learn","plant","cover","food","sun","state","keep","eye",
  "never","start","city","tree","cross","farm","hard","begin","might","story","saw","far","sea","draw","late","run","while","press","close","night",
  "real","life","few","north","open","seem","together","next","white","children","got","walk","example","ease","paper","group","always","music","those","both",
  "mark","often","until","mile","river","car","feet","care","second","book","carry","took","science","eat","room","friend","began","idea","fish","mountain",
  "stop","once","base","hear","horse","cut","sure","watch","color","face","wood","main","enough","plain","girl","usual","young","ready","above","ever",
  "red","list","though","feel","talk","bird","soon","body","dog","family","direct","pose","leave","song","measure","door","product","black","short","numeral",
  "class","wind","question","happen","complete","ship","area","half","rock","order","fire","south","problem","piece","told","knew","pass","since","top","whole",
  "king","space","heard","best","hour","better","true","during","hundred","five","remember","step","early","hold","west","ground","interest","reach","fast","verb"
];

const ADVANCED_WORDS = [
  "aberration","abnegation","abstruse","acquiesce","admonish","aesthetic","alacrity","ambiguous","ameliorate","anachronism",
  "analogous","anomaly","antithesis","apocryphal","approbation","arbitrary","arcane","arduous","ascertain","assiduous",
  "astute","audacious","auspicious","austere","avarice","bellicose","benevolent","bombastic","brevity","cacophony",
  "capricious","catalyst","caustic","circumspect","clandestine","cogent","commensurate","compendium","conundrum","copious",
  "corroborate","credulous","cursory","decorum","deference","deleterious","delineate","derivative","desultory","didactic",
  "diffident","diligent","discernible","discordant","disparate","disseminate","dogmatic","ebullient","eclectic","efficacy",
  "egregious","eloquent","elucidate","embellish","empirical","enervate","enigmatic","ephemeral","equivocal","erudite",
  "esoteric","euphemism","exacerbate","exculpate","exigent","expedient","fastidious","fecund","fortuitous","frivolous",
  "garrulous","grandiose","gregarious","hackneyed","harangue","iconoclast","idiosyncratic","impecunious","impetuous","inchoate",
  "incipient","indefatigable","ineffable","inexorable","ingenious","ingenuous","inimical","innocuous","insidious","intransigent",
  "inundate","inveterate","laconic","lament","laudable","lucid","magnanimous","malleable","meticulous","mitigate",
  "nefarious","obfuscate","obstinate","ostentatious","paradigm","paradox","parsimonious","pedantic","perfunctory","pernicious",
  "perspicacious","pertinent","phlegmatic","pragmatic","precipitate","preclude","precocious","prescient","probity","prodigious",
  "proliferate","propensity","prudent","pugnacious","quandary","querulous","quixotic","recalcitrant","recondite","refute",
  "relegate","reproach","repudiate","resilient","reticent","reverence","sagacious","salient","sanguine","scrupulous",
  "spurious","stoic","strident","superfluous","surreptitious","taciturn","tenacious","terse","transient","ubiquitous",
  "vacillate","venerate","verbose","vex","viable","vindicate","virtuoso","vitriolic","volatile","zealous"
];

const PUNCTUATION_MARKS = [".", ",", "!", "?", ";", ":"];

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function randomSeed() {
  return Math.floor(Math.random() * 2 ** 32);
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

function makeRandomToken(rand: () => number): string {
  const syllables = [
    "ba","be","bi","bo","bu","ca","ce","ci","co","cu","da","de","di","do","du",
    "fa","fe","fi","fo","fu","ga","ge","gi","go","gu","la","le","li","lo","lu",
    "ma","me","mi","mo","mu","na","ne","ni","no","nu","pa","pe","pi","po","pu",
    "ra","re","ri","ro","ru","sa","se","si","so","su","ta","te","ti","to","tu",
    "va","ve","vi","vo","vu","za","ze","zi","zo","zu"
  ];
  const count = 2 + Math.floor(rand() * 3);
  let out = "";
  for (let i = 0; i < count; i++) out += pick(syllables, rand);
  return out;
}

function makeNumberToken(rand: () => number): string {
  const len = 1 + Math.floor(rand() * 4); // 1-4 digits
  let s = "";
  for (let i = 0; i < len; i++) s += String(Math.floor(rand() * 10));
  // avoid leading zero-only weirdness like "000" feeling too odd? keep as-is for variety
  return s;
}

function capitalize(s: string): string {
  return s.length === 0 ? s : s[0].toUpperCase() + s.slice(1);
}

function applyPunctuation(word: string, rand: () => number, index: number): string {
  // Add punctuation to some words and occasional capitalization to feel natural.
  let out = word;
  const roll = rand();
  if (index === 0 || roll < 0.12) out = capitalize(out);
  if (roll < 0.18) {
    const mark = pick(PUNCTUATION_MARKS, rand);
    // don't end with ":" or ";" as first char weirdness; fine in general
    out = out + mark;
  } else if (roll > 0.94) {
    out = `"${out}"`;
  } else if (roll > 0.90 && roll <= 0.94) {
    out = `(${out})`;
  }
  return out;
}

export function generateWords(config: TestConfig, countOverride?: number, seed?: number): string[] {
  const count =
    countOverride ??
    (config.mode === "words" ? config.wordCount : estimateWordCount(config.duration));
  const rand = mulberry32(seed ?? randomSeed());
  const words: string[] = [];

  const category: WordCategory = config.category;

  for (let i = 0; i < count; i++) {
    let word: string;
    switch (category) {
      case "common":
        word = pick(COMMON_WORDS, rand);
        break;
      case "advanced":
        word = pick(ADVANCED_WORDS, rand);
        break;
      case "random":
        word = makeRandomToken(rand);
        break;
      case "numbers":
        word = makeNumberToken(rand);
        break;
      case "punctuation":
        word = applyPunctuation(pick(COMMON_WORDS, rand), rand, i);
        break;
      case "mixed": {
        const roll = rand();
        if (roll < 0.45) word = pick(COMMON_WORDS, rand);
        else if (roll < 0.65) word = pick(ADVANCED_WORDS, rand);
        else if (roll < 0.8) word = makeNumberToken(rand);
        else word = makeRandomToken(rand);
        if (config.punctuation || roll > 0.82) {
          word = applyPunctuation(word, rand, i);
        }
        break;
      }
      default:
        word = pick(COMMON_WORDS, rand);
    }

    // Apply optional punctuation/numbers toggles for non-special categories.
    if (category === "common" || category === "advanced" || category === "random") {
      if (config.numbers && rand() < 0.12) {
        // occasionally insert a number token instead
        word = makeNumberToken(rand);
      }
      if (config.punctuation && rand() < 0.22) {
        word = applyPunctuation(word, rand, i);
      }
    }

    words.push(word);
  }

  return words;
}

export function estimateWordCount(durationSeconds: number): number {
  // Enough words for even very fast typists (e.g. 250 wpm for 120s => 500 words).
  // Use a generous buffer.
  const perSecond = 2.2; // ~132 wpm worth of words
  return Math.max(30, Math.ceil(durationSeconds * perSecond));
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
