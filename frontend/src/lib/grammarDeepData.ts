export interface WordCreationType {
  number: number;
  name: string;
  subtitle: string;
  howItWorks: string;
  subRules: { label: string; detail: string; examples: string[] }[];
  ieltsTip: string;
}

export interface SpellingRule {
  title: string;
  rule: string;
  examples: string[];
  exception?: string;
}

export interface TenseComparison {
  title: string;
  leftTitle: string;
  leftUse: string;
  leftEx: string;
  rightTitle: string;
  rightUse: string;
  rightEx: string;
  keyClue: string;
}

export interface IrregularVerbRow {
  v1: string;
  v2: string;
  v3: string;
  meaning: string;
}

export interface WhWordGuide {
  word: string;
  asksFor: string;
  example: string;
  note: string;
}

export interface FoundationCard {
  title: string;
  summary: string;
  rows: { label: string; detail: string; example: string }[];
  tip: string;
}

export const TEN_WORD_CREATION_TYPES: WordCreationType[] = [
  {
    number: 1,
    name: "Derivation — Prefixes (Added BEFORE the root)",
    subtitle: "Changes the MEANING of a word (rarely changes its part of speech)",
    howItWorks: "Prefix + Root word → New meaning. Notice the original word class usually stays the same (e.g., happy [adj] → unhappy [adj], agree [verb] → disagree [verb]).",
    subRules: [
      { label: "Negative & Opposite Prefixes", detail: "un- (most common), in- (formal), im- (before b/m/p), il- (before l), ir- (before r), dis- (reverse), non- (not), a- (without)", examples: ["fair → unfair", "equitable → inequitable", "possible → impossible", "legal → illegal", "regular → irregular", "agree → disagree", "renewable → non-renewable", "symmetrical → asymmetrical"] },
      { label: "Wrongly / Badly Prefixes", detail: "mis- (wrongly), mal- (badly/faulty), pseudo- (fake)", examples: ["inform → misinform", "manage → mismanage", "nutrition → malnutrition", "function → malfunction", "science → pseudoscience"] },
      { label: "Time & Order Prefixes", detail: "pre- (before), post- (after), re- (again), fore- (ahead), ex- (former), co- (together)", examples: ["historic → prehistoric", "war → postwar", "build → rebuild", "cast → forecast", "president → ex-president", "operate → cooperate"] },
      { label: "Size, Degree & Number Prefixes", detail: "over- (too much), under- (too little), micro- (tiny), macro- (large), semi- (half), mono- (1), bi- (2), multi- (many), inter- (between), intra- (within), trans- (across)", examples: ["crowded → overcrowded", "funded → underfunded", "plastic → microplastic", "economy → macroeconomics", "final → semifinal", "lingual → bilingual", "national → multinational", "city → intercity", "continental → transcontinental"] },
      { label: "Attitude Prefixes", detail: "pro- (in favor of), anti- (against), counter- (opposing), de- (remove/reverse)", examples: ["active → proactive", "biotic → antibiotic", "argument → counter-argument", "carbonize → decarbonize", "regulate → deregulate"] },
    ],
    ieltsTip: "IELTS Reading constantly swaps 'not fair' with 'unfair/inequitable' or 'too expensive' with 'overpriced'. Spotting prefixes catches traps in seconds!",
  },
  {
    number: 2,
    name: "Derivation — Suffixes (Added AFTER the root)",
    subtitle: "Changes the PART OF SPEECH (Verb ↔ Noun ↔ Adjective ↔ Adverb)",
    howItWorks: "Root word + Suffix → New word class! Always check the spelling changes when adding a suffix (drop silent -e, change y → i, double final consonant).",
    subRules: [
      { label: "Noun Suffixes (Things, Concepts, People)", detail: "-tion/-sion/-ation (actions), -ment (process/result), -ity/-ness (quality), -ance/-ence (state), -ship/-hood (status), -er/-or/-ist/-ian (person)", examples: ["educate → education", "decide → decision", "develop → development", "stable → stability", "aware → awareness", "perform → performance", "leader → leadership", "child → childhood", "research → researcher", "economy → economist"] },
      { label: "Verb Suffixes (Actions)", detail: "-ize/-ise (make/become), -ify (convert into), -ate (bring about), -en (strengthen/widen)", examples: ["modern → modernize", "incentive → incentivize", "simple → simplify", "diverse → diversify", "active → activate", "valid → validate", "wide → widen", "strength → strengthen"] },
      { label: "Adjective Suffixes (Describing words)", detail: "-al/-ical, -ive, -ous, -able/-ible (can be), -ful/-less (with/without), -ic, -ary/-ory, -ish (somewhat)", examples: ["environment → environmental", "effect → effective", "danger → dangerous", "sustain → sustainable", "access → accessible", "harm → harmful / harmless", "demography → demographic", "regulate → regulatory"] },
      { label: "Adverb Suffixes (How/When/Degree)", detail: "-ly (most common; -ic → -ically!), -ward(s) (direction), -wise (in terms of)", examples: ["sharp → sharply", "steady → steadily", "economic → economically", "basic → basically", "up → upward", "clock → clockwise", "budget → budget-wise"] },
      { label: "CRITICAL Suffix Spelling Rules", detail: "1) Drop silent -e before vowel suffix (make → making, create → creation). 2) Change consonant+y → i (happy → happiness, rely → reliable). 3) Double final CVC consonant when stressed (big → bigger, begin → beginning).", examples: ["decide + -ion → decision", "beauty + -ful → beautiful", "economy + -ist → economist", "stop + -ed → stopped", "public + -ly → publicly (exception!)"] },
    ],
    ieltsTip: "Mastering suffix changes lets you paraphrase essays effortlessly: 'People consume more' → 'Rising consumption'!",
  },
  {
    number: 3,
    name: "Compounding (Joining 2+ whole words)",
    subtitle: "Creates ONE specific meaning from two or more separate words",
    howItWorks: "Combine Noun + Noun, Adj + Noun, Verb + Noun, or Preposition + Noun. Written in 3 styles: Closed (1 word), Hyphenated (-), or Open (2 words).",
    subRules: [
      { label: "Closed Compounds (1 word)", detail: "Two words fused completely with no space", examples: ["greenhouse", "smartphone", "classroom", "lifetime", "renewable (derived)", "feedback", "bottleneck", "waterfall", "downside", "outbreak"] },
      { label: "Hyphenated Compounds (with -)", detail: "Joined by a hyphen — especially compound adjectives BEFORE a noun!", examples: ["long-term goal", "well-known author", "high-speed rail", "four-day week", "low-income family", "decision-making", "short-lived", "self-driving"] },
      { label: "Open Compounds (2 words, 1 idea)", detail: "Kept separate in spelling, treated as one noun", examples: ["climate change", "public transport", "social media", "artificial intelligence", "real estate", "heart attack", "carbon footprint"] },
      { label: "Pluralizing Rule", detail: "Usually pluralize the MAIN noun (the headword)!", examples: ["mother-in-law → mothers-in-law", "passer-by → passers-by", "traffic light → traffic lights", "bus stop → bus stops"] },
    ],
    ieltsTip: "Hyphen rule examiners love: 'a five-year plan' (NO -s before noun!) vs 'The plan lasts five years' (WITH -s after verb!).",
  },
  {
    number: 4,
    name: "Conversion / Zero Derivation (Same word, new role!)",
    subtitle: "Changes part of speech WITHOUT adding any prefix or suffix",
    howItWorks: "The spelling stays 100% identical, while the sentence position turns a Noun into a Verb, Verb into Noun, or Adjective into Verb.",
    subRules: [
      { label: "Noun → Verb", detail: "Everyday & modern English turns nouns into action verbs", examples: ["an impact → to impact", "water → to water plants", "Google → to google", "email → to email", "access → to access", "benefit → to benefit"] },
      { label: "Verb → Noun", detail: "Add 'a/an/the' before an action verb", examples: ["to increase → an increase", "to decline → a decline", "to research → research", "to run → a run", "to update → an update"] },
      { label: "Adjective → Verb / Noun", detail: "Adjectives acting as verbs or collective nouns", examples: ["empty (adj) → to empty (verb)", "clean → to clean", "the poor (noun group)", "the elderly (noun group)"] },
      { label: "Pronunciation Stress Shift Rule!", detail: "In 2-syllable noun/verb pairs, stress the FIRST syllable for NOUNS and SECOND syllable for VERBS!", examples: ["PREsent (n) vs preSENT (v)", "INcrease (n) vs inCREASE (v)", "REcord (n) vs reCORD (v)", "PROduce (n) vs proDUCE (v)", "IMport (n) vs imPORT (v)"] },
    ],
    ieltsTip: "Speaking Band 8+ examiners notice correct stress shift immediately — say 'a steep INcrease' (noun) vs 'prices inCREASE' (verb)!",
  },
  {
    number: 5,
    name: "Blending (Portmanteau — Fusing parts of 2 words)",
    subtitle: "Takes the START of word 1 + END of word 2",
    howItWorks: "Unlike compounding (whole words), blending cuts and glues pieces together to invent modern terms.",
    subRules: [
      { label: "Classic & IELTS-Ready Blends", detail: "Recognize these in Reading & Listening passages", examples: ["smoke + fog → smog", "broadcast + iPod → podcast", "web + seminar → webinar", "financial + tech → fintech", "education + tech → edtech", "motor + hotel → motel", "breakfast + lunch → brunch", "information + entertainment → infotainment"] },
    ],
    ieltsTip: "Great for understanding modern BBC Listening & Reading articles on technology, health, and media!",
  },
  {
    number: 6,
    name: "Clipping (Shortening a longer word)",
    subtitle: "Drops the beginning, end, or both while keeping the exact same meaning",
    howItWorks: "Used heavily in casual speech — knowing the full original word protects your formal Writing score!",
    subRules: [
      { label: "Back Clipping (drop ending)", detail: "Most common type in English", examples: ["examination → exam", "laboratory → lab", "advertisement → ad", "information → info", "gymnasium → gym", "application → app", "photograph → photo"] },
      { label: "Front & Middle Clipping", detail: "Drops the start or both ends", examples: ["telephone → phone", "aeroplane → plane", "internet → net", "influenza → flu", "refrigerator → fridge"] },
    ],
    ieltsTip: "In Speaking Part 1, 'exam / app / photo' sound natural. In Writing Task 2, prefer full academic words ('examination', 'advertisement', 'information')!",
  },
  {
    number: 7,
    name: "Acronyms & Initialisms (First Letters)",
    subtitle: "Formed from the initial letters of multi-word phrases",
    howItWorks: "Acronyms are pronounced as ONE word; Initialisms are pronounced LETTER BY LETTER.",
    subRules: [
      { label: "Acronyms (Read as a word)", detail: "Say it like a normal spoken word", examples: ["NATO (nay-toh)", "UNESCO (yoo-nes-coh)", "NASA (na-suh)", "LASER (Light Amplification…)", "RADAR"] },
      { label: "Initialisms (Spell letter by letter)", detail: "Pronounce each letter individually", examples: ["AI (A-I)", "GDP (G-D-P)", "BBC (B-B-C)", "EV (E-V)", "CEO (C-E-O)", "UK / USA"] },
    ],
    ieltsTip: "Writing rule: spell it out the FIRST time with the short form in brackets → 'Artificial Intelligence (AI) is reshaping work. Subsequently, AI…'",
  },
  {
    number: 8,
    name: "Back-Formation (Creating a shorter base verb)",
    subtitle: "Looks like a suffix was removed — historically formed backward from a longer noun!",
    howItWorks: "English speakers saw 'editor' and assumed 'edit' existed — removing '-or' created the verb!",
    subRules: [
      { label: "Common Back-Formations", detail: "Everyday verbs formed backwards from nouns", examples: ["editor → edit", "donation → donate", "legislation → legislate", "television → televise", "babysitter → babysit", "burgle ← burglar", "enthusiasm → enthuse"] },
    ],
    ieltsTip: "Don't confuse derivation (edit → editor) with back-formation — for your exams, just make sure you use the right word class in the right slot!",
  },
  {
    number: 9,
    name: "Borrowing / Loanwords (Greek, Latin, French origins)",
    subtitle: "Words adopted from other languages — with special irregular plurals!",
    howItWorks: "Academic English borrows heavily from Latin, Greek, and French. Watch out for their unusual plural endings!",
    subRules: [
      { label: "Greek & Latin Irregular Plurals (HIGH-YIELD IELTS!)", detail: "Memorize these — huge Reading & Writing Task 2 accuracy boosters", examples: ["phenomenon → phenomena", "criterion → criteria", "analysis → analyses", "crisis → crises", "hypothesis → hypotheses", "curriculum → curricula", "medium → media", "stimulus → stimuli", "index → indices", "datum → data"] },
      { label: "French & Everyday Loanwords", detail: "Notice silent letters & foreign pronunciations", examples: ["entrepreneur (French)", "boulevard (French)", "status quo (Latin)", "algorithm (Arabic)", "tsunami (Japanese)", "safari (Swahili)"] },
    ],
    ieltsTip: "Never write 'criterias' or 'phenomenons' — 'criteria' and 'phenomena' are ALREADY plural! ('one criterion / several criteria').",
  },
  {
    number: 10,
    name: "Reduplication, Eponyms & Onomatopoeia",
    subtitle: "Special expressive word-building tools",
    howItWorks: "Repeated sounds, words named after people/places, and sound-imitating words.",
    subRules: [
      { label: "Reduplication (Repeated words/sounds)", detail: "Often hyphenated in Speaking & idioms", examples: ["win-win situation", "step-by-step", "face-to-face", "zigzag", "tick-tock", "chit-chat"] },
      { label: "Eponyms (Named after a person)", detail: "Proper names that became common words", examples: ["boycott (Charles Boycott)", "sandwich (Earl of Sandwich)", "celsius (Anders Celsius)", "diesel (Rudolf Diesel)", "algorithm (al-Khwarizmi)"] },
      { label: "Onomatopoeia (Sound words)", detail: "Words that imitate real sounds", examples: ["buzz", "hiss", "crash", "splash", "murmur", "sizzle"] },
    ],
    ieltsTip: "'Face-to-face communication' and 'a win-win compromise' are super natural collocations for Speaking Part 3 & Task 2!",
  },
];

export const TENSE_SPELLING_RULES: SpellingRule[] = [
  {
    title: "Adding -s / -es (Present Simple: he/she/it)",
    rule: "Most verbs add -s. Verbs ending in -s, -sh, -ch, -x, -o add -es. Consonant + y → -ies. Vowel + y → just -s.",
    examples: ["work → works", "watch → watches", "go → goes", "study → studies", "play → plays", "fix → fixes"],
  },
  {
    title: "Adding -ing (All Continuous Tenses)",
    rule: "Drop final silent -e. If ending in CVC (consonant-vowel-consonant) with stress on last syllable, DOUBLE the last letter. Change -ie → -ying.",
    examples: ["make → making", "stop → stopping", "begin → beginning", "plan → planning", "lie → lying", "open → opening (NOT double — stress on 1st syllable!)"],
    exception: "Never double w, x, or y (snowing, fixing, playing).",
  },
  {
    title: "Adding -ed (Regular Past Simple & V3)",
    rule: "Ends in -e → add -d only. Consonant + y → -ied. Stressed CVC → double final consonant + -ed.",
    examples: ["decide → decided", "study → studied", "stop → stopped", "prefer → preferred", "visit → visited", "enjoy → enjoyed"],
  },
];

export const TENSE_COMPARISONS: TenseComparison[] = [
  {
    title: "Present Simple vs Present Continuous",
    leftTitle: "Present Simple",
    leftUse: "Permanent facts, habits, routines, timetables.",
    leftEx: "I study English every morning. (routine)",
    rightTitle: "Present Continuous",
    rightUse: "Happening right now, temporary, or changing trend nowadays.",
    rightEx: "I am studying grammar right now. (temporary/now)",
    keyClue: "Permanent/habit → Simple | Temporary/in-progress → Continuous",
  },
  {
    title: "Past Simple vs Present Perfect",
    leftTitle: "Past Simple",
    leftUse: "Finished past event with a specific time (yesterday, in 2019, ago).",
    leftEx: "Solar output jumped in 2022.",
    rightTitle: "Present Perfect",
    rightUse: "Past event connected to NOW — NO exact past time, or ongoing since/for.",
    rightEx: "Solar output has jumped sharply over the past decade.",
    keyClue: "Exact past timestamp? → Past Simple | Up to now / result visible now? → Present Perfect",
  },
  {
    title: "Past Simple vs Past Perfect",
    leftTitle: "Past Simple",
    leftUse: "Main event or sequential past actions in order.",
    leftEx: "I finished the essay and submitted it.",
    rightTitle: "Past Perfect",
    rightUse: "Earlier event finished BEFORE another past moment ('by 2020', 'before').",
    rightEx: "By 2020, sales had already doubled.",
    keyClue: "Action #1 (earlier) → Past Perfect | Action #2 (later) → Past Simple",
  },
  {
    title: "Will vs Be Going To",
    leftTitle: "Will + V1",
    leftUse: "Predictions based on opinion, instant decisions, promises.",
    leftEx: "AI will transform healthcare. (prediction)",
    rightTitle: "Am/Is/Are going to + V1",
    rightUse: "Already decided plans OR predictions with visible present proof.",
    rightEx: "Look at those dark clouds — it's going to rain!",
    keyClue: "Instant decision/prediction → will | Prior plan/visible evidence → going to",
  },
  {
    title: "FOR vs SINCE (Perfect Tenses)",
    leftTitle: "FOR + Duration (length of time)",
    leftUse: "How LONG an action lasted.",
    leftEx: "for 2 hours, for 9 days, for five years, for a long time",
    rightTitle: "SINCE + Starting Point",
    rightUse: "WHEN the action started.",
    rightEx: "since 9 AM, since Monday, since 2019, since I moved here",
    keyClue: "Count the duration → FOR | Name the starting date/moment → SINCE",
  },
  {
    title: "Have been to vs Have gone to",
    leftTitle: "Have been to",
    leftUse: "Visited and ALREADY RETURNED back.",
    leftEx: "She has been to London twice. (she is back now)",
    rightTitle: "Have gone to",
    rightUse: "Left and is STILL THERE (has not returned yet).",
    rightEx: "She has gone to London. (she is in London right now)",
    keyClue: "Returned → been | Still away → gone",
  },
];

export const IRREGULAR_VERBS: IrregularVerbRow[] = [
  { v1: "arise", v2: "arose", v3: "arisen", meaning: "emerge / happen" },
  { v1: "begin", v2: "began", v3: "begun", meaning: "start" },
  { v1: "build", v2: "built", v3: "built", meaning: "construct" },
  { v1: "choose", v2: "chose", v3: "chosen", meaning: "select" },
  { v1: "draw", v2: "drew", v3: "drawn", meaning: "produce / attract" },
  { v1: "fall", v2: "fell", v3: "fallen", meaning: "drop / decrease" },
  { v1: "find", v2: "found", v3: "found", meaning: "discover" },
  { v1: "give", v2: "gave", v3: "given", meaning: "provide" },
  { v1: "grow", v2: "grew", v3: "grown", meaning: "increase / develop" },
  { v1: "hold", v2: "held", v3: "held", meaning: "keep / maintain" },
  { v1: "lead", v2: "led", v3: "led", meaning: "guide / cause" },
  { v1: "make", v2: "made", v3: "made", meaning: "create / produce" },
  { v1: "overtake", v2: "overtook", v3: "overtaken", meaning: "surpass (Task 1!)" },
  { v1: "rise", v2: "rose", v3: "risen", meaning: "go up (NO object!)" },
  { v1: "see", v2: "saw", v3: "seen", meaning: "observe / witness" },
  { v1: "set", v2: "set", v3: "set", meaning: "establish / fix" },
  { v1: "shrink", v2: "shrank", v3: "shrunk", meaning: "become smaller" },
  { v1: "spend", v2: "spent", v3: "spent", meaning: "use money/time" },
  { v1: "spread", v2: "spread", v3: "spread", meaning: "expand across" },
  { v1: "take", v2: "took", v3: "taken", meaning: "require / capture" },
  { v1: "teach", v2: "taught", v3: "taught", meaning: "instruct" },
  { v1: "undergo", v2: "underwent", v3: "undergone", meaning: "experience change" },
  { v1: "understand", v2: "understood", v3: "understood", meaning: "comprehend" },
  { v1: "write", v2: "wrote", v3: "written", meaning: "compose" },
];

export const WH_WORD_GUIDE: WhWordGuide[] = [
  { word: "Who", asksFor: "Person (subject or object)", example: "Who wrote this essay?", note: "Subject form — everyday English uses Who for objects too." },
  { word: "Whom", asksFor: "Formal person (object)", example: "To whom did you submit the letter?", note: "Used after prepositions in formal letters." },
  { word: "Whose", asksFor: "Possession / owner", example: "Whose dictionary is on the desk?", note: "Never confuse with Who's (= Who is / Who has)!" },
  { word: "What", asksFor: "Open choice / thing / idea", example: "What causes urban heat islands?", note: "Use when there are unlimited possible answers." },
  { word: "Which", asksFor: "Limited choice (from options)", example: "Which section feels hardest — Listening or Writing?", note: "Use when choosing from a small, known set." },
  { word: "Where", asksFor: "Place / location", example: "Where did solar grow fastest?", note: "No preposition 'to/at' needed unless specific." },
  { word: "When", asksFor: "Time / date", example: "When does your IELTS exam start?", note: "Answer with a time, day, or period." },
  { word: "Why", asksFor: "Reason / cause", example: "Why do commuters prefer private cars?", note: "Answers usually start with 'Because / Due to'." },
  { word: "How", asksFor: "Manner / method / condition", example: "How does automatic enrollment work?", note: "Combines with adjectives/adverbs below!" },
  { word: "How many / How much", asksFor: "Countable vs Uncountable quantity", example: "How many words did you write? / How much water is used?", note: "MANY + plural countable | MUCH + uncountable!" },
  { word: "How long / How often", asksFor: "Duration vs Frequency", example: "How long have you studied? / How often do you read?", note: "LONG → for 2 hours | OFTEN → twice a day." },
];

export const ALL_TENSES_QUESTION_TABLE = [
  { tense: "Present Simple", structure: "Do/Does + S + V1?", example: "Does solar power cost less now?" },
  { tense: "Present Continuous", structure: "Am/Is/Are + S + V-ing?", example: "Are cities banning older cars?" },
  { tense: "Present Perfect", structure: "Have/Has + S + V3?", example: "Has your score improved this week?" },
  { tense: "Present Perf. Cont.", structure: "Have/Has + S + been + V-ing?", example: "Have you been practicing daily?" },
  { tense: "Past Simple", structure: "Did + S + V1?", example: "Did cycling double after 2010?" },
  { tense: "Past Continuous", structure: "Was/Were + S + V-ing?", example: "Were you sleeping at midnight?" },
  { tense: "Past Perfect", structure: "Had + S + V3?", example: "Had sales peaked before 2022?" },
  { tense: "Past Perf. Cont.", structure: "Had + S + been + V-ing?", example: "Had she been living there long?" },
  { tense: "Future Simple", structure: "Will + S + V1?", example: "Will AI replace routine jobs?" },
  { tense: "Future Continuous", structure: "Will + S + be + V-ing?", example: "Will you be studying at 8 PM?" },
  { tense: "Future Perfect", structure: "Will + S + have + V3?", example: "Will you have finished by Jan 5?" },
  { tense: "Future Perf. Cont.", structure: "Will + S + have been + V-ing?", example: "Will they have been testing all year?" },
];

export const FOUNDATIONS_CARDS: FoundationCard[] = [
  {
    title: "All 8 Parts of Speech (Building Blocks of Every Sentence)",
    summary: "Every English word plays one of 8 jobs inside a sentence.",
    rows: [
      { label: "Noun", detail: "Person, place, thing, or idea", example: "student, city, resilience, data" },
      { label: "Pronoun", detail: "Replaces a noun to avoid repetition", example: "he, she, it, they, which, this" },
      { label: "Verb", detail: "Action or state of being", example: "mitigate, fluctuate, be, remain" },
      { label: "Adjective", detail: "Describes a noun or pronoun", example: "substantial, urban, pragmatic" },
      { label: "Adverb", detail: "Describes a verb, adjective, or adverb", example: "sharply, predominantly, very" },
      { label: "Preposition", detail: "Links noun to time/place/direction", example: "in, on, at, to, between, despite" },
      { label: "Conjunction", detail: "Joins words or clauses together", example: "and, but, although, whereas, because" },
      { label: "Interjection", detail: "Short emotion (Speaking only!)", example: "Oh!, Wow!, Well, Honestly" },
    ],
    tip: "Before fixing any grammar mistake, ask: 'Which part of speech belongs in this exact slot?'",
  },
  {
    title: "English Sentence Word Order (S → V → O → M → P → T)",
    summary: "Standard English follows a very strict sequence — breaking it sounds unnatural.",
    rows: [
      { label: "S — Subject", detail: "Who/what does the action", example: "Urban commuters" },
      { label: "V — Verb", detail: "The action/state", example: "take" },
      { label: "O — Object", detail: "Who/what receives the action", example: "the metro" },
      { label: "M — Manner", detail: "How?", example: "regularly" },
      { label: "P — Place", detail: "Where?", example: "in central London" },
      { label: "T — Time", detail: "When?", example: "every weekday morning." },
    ],
    tip: "Put Place BEFORE Time! Wrong: 'I went yesterday to school.' → Right: 'I went to school yesterday.'",
  },
  {
    title: "Prepositions Triangle: IN / ON / AT (Time & Place)",
    summary: "Think of a pyramid: BIG (IN) → MEDIUM (ON) → EXACT POINT (AT).",
    rows: [
      { label: "IN (Biggest / Inside)", detail: "Months, years, centuries, seasons, cities, countries, enclosed spaces", example: "in 2027, in January, in winter, in India, in the morning, in a room" },
      { label: "ON (Medium / Surface)", detail: "Specific days, dates, surfaces, streets, public transport", example: "on Monday, on January 6, on the table, on Main Street, on a bus" },
      { label: "AT (Exact Point)", detail: "Exact clock time, night, exact addresses, specific spots", example: "at 9:30 AM, at night, at the airport, at the bus stop, at noon" },
    ],
    tip: "Exception to lock in: 'in the morning / afternoon / evening' — BUT 'at night'!",
  },
  {
    title: "Articles Decision Guide (a / an / the / zero)",
    summary: "Missing articles are the #1 hidden error keeping Band 7 writers from Band 8!",
    rows: [
      { label: "A / AN (Non-specific singular countable)", detail: "Mentioned for the first time. Use 'an' before vowel SOUNDS (not just letters!).", example: "a university (/yoo/ sound!), an hour (silent h!), a renewable grid" },
      { label: "THE (Specific / Known / Unique)", detail: "Already mentioned, only one exists, superlatives, specific 'of' phrases", example: "the sun, the internet, the government, the best score, the rise of AI" },
      { label: "ZERO ARTICLE (No article)", detail: "General plural nouns, uncountable ideas, countries (most), meals, sports", example: "Education matters. Cars cause smog. Coffee is popular. India, Japan" },
    ],
    tip: "Exceptions with 'the': the UK, the USA, the UAE, the Netherlands, the Philippines (plural/kingdom/united names!).",
  },
  {
    title: "Subject-Verb Agreement — 8 Tricky Exam Traps",
    summary: "Singular subject → singular verb (-s/is/was/has). Plural subject → plural verb.",
    rows: [
      { label: "The number of vs A number of", detail: "'The number of' = SINGULAR | 'A number of' = PLURAL", example: "The number of cars IS rising. / A number of cars ARE parked." },
      { label: "Everyone / Everybody / Each / Neither", detail: "Always SINGULAR!", example: "Everyone needs rest. / Each student has a goal." },
      { label: "Gerund (-ing) subjects", detail: "Treat an -ing activity as SINGULAR", example: "Reading newspapers improves vocabulary." },
      { label: "Uncountable nouns", detail: "Always SINGULAR (advice, data, news, equipment, traffic)", example: "Traffic is heavy. / The news was encouraging." },
      { label: "With / Along with / As well as", detail: "Ignore the extra phrase — match the FIRST subject!", example: "The teacher, along with her students, IS ready." },
    ],
    tip: "In Writing Task 2, always double-check every verb after 'which / who / that' matches its real antecedent noun!",
  },
  {
    title: "Punctuation Rules for Clean Band 8+ Writing",
    summary: "Correct punctuation controls rhythm, clarity, and Grammatical Range & Accuracy.",
    rows: [
      { label: "Comma (,)", detail: "After introductory phrases ('However,'), lists, non-defining clauses (', which…'), before FANBOYS joining 2 sentences", example: "Consequently, costs fell. / Cities, which grow fast, need transit." },
      { label: "Semicolon (;)", detail: "Joins 2 closely linked FULL sentences — fixes comma splices cleanly!", example: "Rail is expensive upfront; however, it lasts for decades." },
      { label: "Colon (:)", detail: "Introduces a list, explanation, or punchy summary after a FULL sentence", example: "Two goals matter most: clarity and speed." },
      { label: "Apostrophe (')", detail: "Possession (student's / students') or contractions (don't — Speaking only!)", example: "it's = it is | its = belonging to it (NO apostrophe!)" },
      { label: "Hyphen (-)", detail: "Compound adjectives BEFORE a noun, numbers 21–99", example: "a high-speed train, a ten-year study, twenty-five" },
    ],
    tip: "Formal Writing Task 2 rule: avoid contractions ('don't' → 'do not', 'can't' → 'cannot')!",
  },
];

export const EXPANDED_WORD_FAMILIES = [
  { noun: "economy / economics", verb: "economize", adjective: "economic / economical", adverb: "economically" },
  { noun: "sustainability", verb: "sustain", adjective: "sustainable", adverb: "sustainably" },
  { noun: "significance", verb: "signify", adjective: "significant", adverb: "significantly" },
  { noun: "fluctuation", verb: "fluctuate", adjective: "fluctuating", adverb: "—" },
  { noun: "innovation / innovator", verb: "innovate", adjective: "innovative", adverb: "innovatively" },
  { noun: "reliance / reliability", verb: "rely", adjective: "reliable / reliant", adverb: "reliably" },
  { noun: "benefit", verb: "benefit", adjective: "beneficial", adverb: "beneficially" },
  { noun: "access / accessibility", verb: "access", adjective: "accessible", adverb: "accessibly" },
  { noun: "dominance", verb: "dominate", adjective: "dominant / predominant", adverb: "predominantly" },
  { noun: "vulnerability", verb: "—", adjective: "vulnerable", adverb: "vulnerably" },
  { noun: "regulation / regulator", verb: "regulate", adjective: "regulatory / regulated", adverb: "—" },
  { noun: "productivity / product", verb: "produce", adjective: "productive", adverb: "productively" },
  { noun: "analysis / analyst", verb: "analyze", adjective: "analytical", adverb: "analytically" },
  { noun: "consumption / consumer", verb: "consume", adjective: "consumable", adverb: "—" },
  { noun: "pollution / pollutant", verb: "pollute", adjective: "polluted / polluting", adverb: "—" },
  { noun: "mitigation", verb: "mitigate", adjective: "mitigating", adverb: "—" },
  { noun: "efficiency", verb: "—", adjective: "efficient / inefficient", adverb: "efficiently" },
  { noun: "equality / equity", verb: "equalize", adjective: "equal / equitable", adverb: "equally / equitably" },
];
