export interface TenseLesson {
  id: string;
  group: "Present" | "Past" | "Future";
  name: string;
  formulaPos: string;
  formulaNeg: string;
  formulaQ: string;
  whenToUse: string[];
  signalWords: string[];
  ieltsTip: string;
  commonMistake: { wrong: string; right: string };
  examples: string[];
}

export interface WordFormationRule {
  title: string;
  explanation: string;
  items: { affix: string; creates: string; examples: string[] }[];
}

export interface WordFamilyRow {
  noun: string;
  verb: string;
  adjective: string;
  adverb: string;
}

export interface QuestionRule {
  title: string;
  formula: string;
  whenToUse: string;
  examples: string[];
  trap: string;
}

export interface StructureLesson {
  title: string;
  bandBoost: string;
  formula: string;
  summary: string;
  examples: string[];
  mistake?: { wrong: string; right: string };
}

export type GrammarQuizCategory =
  | "TENSES"
  | "WORD_CREATION"
  | "QUESTIONS"
  | "STRUCTURES"
  | "ERROR_FIX";

export interface GrammarQuestion {
  id: string;
  category: GrammarQuizCategory;
  topic: string;
  prompt: string;
  type: "MCQ" | "FILL_BLANK";
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  explanation: string;
}

export const TENSE_LESSONS: TenseLesson[] = [
  // PRESENT
  {
    id: "present-simple",
    group: "Present",
    name: "Present Simple",
    formulaPos: "Subject + V1 (add -s/-es for he/she/it)",
    formulaNeg: "Subject + do/does not + V1",
    formulaQ: "Do/Does + Subject + V1?",
    whenToUse: ["General truths, facts & science", "Daily habits and routines", "Task 1 charts with NO specific past year", "Task 2 general arguments & opinions"],
    signalWords: ["usually", "always", "frequently", "generally", "every day", "tend to"],
    ieltsTip: "Use Present Simple for your main Writing Task 2 arguments and Speaking Part 1 habits.",
    commonMistake: { wrong: "Public transport reduce traffic congestion.", right: "Public transport reduces traffic congestion." },
    examples: [
      "Solar panels convert sunlight directly into electricity.",
      "She practices BBC Listening every morning before breakfast.",
      "The graph illustrates how household spending varies across five categories.",
      "Do governments allocate enough funding to rural schools?",
    ],
  },
  {
    id: "present-continuous",
    group: "Present",
    name: "Present Continuous",
    formulaPos: "Subject + am/is/are + V-ing",
    formulaNeg: "Subject + am/is/are not + V-ing",
    formulaQ: "Am/Is/Are + Subject + V-ing?",
    whenToUse: ["Actions happening right now", "Changing trends happening nowadays / these days", "Temporary situations", "Fixed near-future plans"],
    signalWords: ["now", "currently", "nowadays", "at present", "increasingly", "this week"],
    ieltsTip: "Great for IELTS Task 2 introductions ('Cities are increasingly adopting...') and Speaking Part 1 current activities.",
    commonMistake: { wrong: "I am knowing the answer to that question.", right: "I know the answer to that question. (stative verb!)" },
    examples: [
      "Electric vehicles are steadily replacing petrol cars across major capitals.",
      "I am currently preparing for my IELTS exam scheduled for January 6.",
      "Many companies are testing a four-day working week this year.",
      "Are teenagers spending too much time on algorithmic apps nowadays?",
    ],
  },
  {
    id: "present-perfect",
    group: "Present",
    name: "Present Perfect",
    formulaPos: "Subject + have/has + V3 (past participle)",
    formulaNeg: "Subject + have/has not + V3",
    formulaQ: "Have/Has + Subject + V3?",
    whenToUse: ["Past actions with a visible result NOW", "Life experiences (no exact time stated)", "Changes over recent years up to today", "Actions starting in the past & continuing now (with for/since)"],
    signalWords: ["since", "for", "recently", "already", "yet", "over the past decade", "so far"],
    ieltsTip: "Band 8 gold in Task 2 intros ('Over the past decade, remote work has reshaped...') and Speaking Part 1/2.",
    commonMistake: { wrong: "I have visited London last year.", right: "I visited London last year. (specific past time = Past Simple!)" },
    examples: [
      "Digital banking has transformed everyday shopping across India.",
      "Scientists have discovered microplastics inside agricultural soils.",
      "I have studied English intensively for the past nine days.",
      "Has your hometown changed dramatically over the last five years?",
    ],
  },
  {
    id: "present-perfect-continuous",
    group: "Present",
    name: "Present Perfect Continuous",
    formulaPos: "Subject + have/has been + V-ing",
    formulaNeg: "Subject + have/has not been + V-ing",
    formulaQ: "Have/Has + Subject + been + V-ing?",
    whenToUse: ["Ongoing activity started in the past emphasizing DURATION", "Recent continuous action with present evidence (e.g., tired, sweating)"],
    signalWords: ["for two hours", "since morning", "lately", "all day", "how long"],
    ieltsTip: "Makes Speaking Part 1 sound completely natural ('I've been focusing on my Writing essays lately').",
    commonMistake: { wrong: "I am learning English since 2018.", right: "I have been learning English since 2018." },
    examples: [
      "Meet has been practicing timed essays for three hours this morning.",
      "Urban temperatures have been climbing steadily since the 1990s.",
      "Have you been listening to BBC podcasts regularly lately?",
      "Engineers have been testing utility batteries to store evening solar power.",
    ],
  },

  // PAST
  {
    id: "past-simple",
    group: "Past",
    name: "Past Simple",
    formulaPos: "Subject + V2 (past form / -ed)",
    formulaNeg: "Subject + did not + V1",
    formulaQ: "Did + Subject + V1?",
    whenToUse: ["Completed actions at a specific past time", "Task 1 charts showing historical years (e.g., 2010–2020)", "Storytelling sequence in Speaking Part 2"],
    signalWords: ["yesterday", "in 2015", "last week", "ago", "from 2010 to 2020", "when"],
    ieltsTip: "Your #1 workhorse tense for Writing Task 1 past graphs and Speaking Part 2 stories!",
    commonMistake: { wrong: "Did you went to the library yesterday?", right: "Did you go to the library yesterday?" },
    examples: [
      "Between 2010 and 2025, cycling doubled from 8 to 16 percent.",
      "Europe generated 28 percent of its electricity from renewables in 2015.",
      "I struggled with T/F/NG questions at first, yet daily drills fixed that.",
      "Did participation rise after automatic enrollment started?",
    ],
  },
  {
    id: "past-continuous",
    group: "Past",
    name: "Past Continuous",
    formulaPos: "Subject + was/were + V-ing",
    formulaNeg: "Subject + was/were not + V-ing",
    formulaQ: "Was/Were + Subject + V-ing?",
    whenToUse: ["Background action in progress when another event interrupted it", "Two simultaneous actions in the past (with 'while')", "Setting the scene in Speaking Part 2"],
    signalWords: ["while", "as", "when", "at that moment", "all evening yesterday"],
    ieltsTip: "Pairing Past Continuous + Past Simple in Speaking Part 2 immediately elevates Grammatical Range.",
    commonMistake: { wrong: "While I studied, the power went out.", right: "While I was studying, the power went out." },
    examples: [
      "While I was commuting home, I listened to a BBC episode on sleep science.",
      "They were still building the new metro line when I first moved here.",
      "At 8 PM yesterday, she was revising her Writing Task 1 overview.",
      "What were you doing when you heard the exam date?",
    ],
  },
  {
    id: "past-perfect",
    group: "Past",
    name: "Past Perfect",
    formulaPos: "Subject + had + V3",
    formulaNeg: "Subject + had not + V3",
    formulaQ: "Had + Subject + V3?",
    whenToUse: ["An earlier past action completed BEFORE another past action", "Task 1 comparisons ('By 2020, sales had doubled...')", "Third conditional ('If I had known...')"],
    signalWords: ["by 2020", "before", "after", "already", "by the time", "until then"],
    ieltsTip: "'By [past year], X had risen to...' is one of the easiest Band 8 grammar upgrades in Task 1!",
    commonMistake: { wrong: "By 2022, China reached 29 percent.", right: "By 2022, China had reached 29 percent." },
    examples: [
      "By 2022, digital library loans had already overtaken physical visits.",
      "Before I took the mock test, I had never timed my essays strictly.",
      "Had the city introduced congestion charges before traffic fell?",
      "He realized he had missed a plural ending only after submitting.",
    ],
  },
  {
    id: "past-perfect-continuous",
    group: "Past",
    name: "Past Perfect Continuous",
    formulaPos: "Subject + had been + V-ing",
    formulaNeg: "Subject + had not been + V-ing",
    formulaQ: "Had + Subject + been + V-ing?",
    whenToUse: ["Ongoing activity that continued UP TO a specific point in the past", "Explaining the past cause of a past condition"],
    signalWords: ["for hours before", "until", "since", "when (past)"],
    ieltsTip: "Use once in Speaking Part 2 storytelling to show full Band 8–9 tense control.",
    commonMistake: { wrong: "She was exhausted because she worked all day.", right: "She was exhausted because she had been working all day." },
    examples: [
      "By the time I reached Band 8, I had been practicing speaking daily for months.",
      "Passengers were frustrated because the train had been running late for hours.",
      "Researchers had been tracking coral reefs for a decade before publishing.",
      "Had they been living abroad long before they returned home?",
    ],
  },

  // FUTURE
  {
    id: "future-simple",
    group: "Future",
    name: "Future Simple (will / going to)",
    formulaPos: "Subject + will + V1   |   am/is/are + going to + V1",
    formulaNeg: "Subject + will not (won't) + V1",
    formulaQ: "Will + Subject + V1?   |   Is/Are + S + going to + V1?",
    whenToUse: ["Predictions & Task 2 future consequences ('will')", "Instant decisions & promises ('will')", "Planned intentions & visible evidence ('going to')"],
    signalWords: ["tomorrow", "next year", "by 2035", "likely", "probably", "in the future"],
    ieltsTip: "Use 'will' cautiously in Task 2 — mix with hedging ('may', 'is likely to', 'could') for Band 8+ tone.",
    commonMistake: { wrong: "If tax rises, drivers will buying fewer cars.", right: "If the tax rises, drivers will buy fewer cars." },
    examples: [
      "Automation will reshape entry-level administrative roles over the next decade.",
      "I am going to complete Full Mock #1 before dinner today.",
      "Will online universities eventually replace traditional lecture halls?",
      "Solar storage costs are going to drop even further by 2030.",
    ],
  },
  {
    id: "future-continuous",
    group: "Future",
    name: "Future Continuous",
    formulaPos: "Subject + will be + V-ing",
    formulaNeg: "Subject + will not be + V-ing",
    formulaQ: "Will + Subject + be + V-ing?",
    whenToUse: ["An action in progress at a specific time in the future", "Natural, polite predictions about ongoing trends"],
    signalWords: ["this time next week", "by 2030", "at 9 AM tomorrow", "in ten years"],
    ieltsTip: "Instant Band 8.5 flex in Speaking Part 3 ('Within ten years, most commuters will be using digital passes').",
    commonMistake: { wrong: "This time next month I will study at university.", right: "This time next month I will be studying at university." },
    examples: [
      "At 10 AM on January 6, I will be focusing calmly on my IELTS exam.",
      "By 2035, most European cities will be running fully electric bus fleets.",
      "Will employees still be commuting five days a week in 2040?",
      "Students won't be carrying heavy printed textbooks everywhere soon.",
    ],
  },
  {
    id: "future-perfect",
    group: "Future",
    name: "Future Perfect",
    formulaPos: "Subject + will have + V3",
    formulaNeg: "Subject + will not have + V3",
    formulaQ: "Will + Subject + have + V3?",
    whenToUse: ["Actions completed BEFORE a future deadline", "Task 1 future projections ('By 2035, solar will have reached 70%')"],
    signalWords: ["by 2030", "by next Friday", "by the time + Present Simple", "before then"],
    ieltsTip: "Essential for Task 1 future projection graphs and confident Band 8+ predictions.",
    commonMistake: { wrong: "By January 5, I will finish all 10 mocks.", right: "By January 5, I will have finished all 10 mocks." },
    examples: [
      "By January 5, I will have completed every critical sprint drill.",
      "By 2035, global EV sales will have overtaken petrol cars in major markets.",
      "Will governments have eliminated single-use plastics by 2040?",
      "The city will have upgraded three metro lines before the tournament opens.",
    ],
  },
  {
    id: "future-perfect-continuous",
    group: "Future",
    name: "Future Perfect Continuous",
    formulaPos: "Subject + will have been + V-ing",
    formulaNeg: "Subject + will not have been + V-ing",
    formulaQ: "Will + Subject + have been + V-ing?",
    whenToUse: ["How long an ongoing action will have lasted BY a future point"],
    signalWords: ["for X years by 2030", "by next June", "for two hours by noon"],
    ieltsTip: "Use sparingly and accurately — it signals C1/C2 mastery in Speaking Part 1/3.",
    commonMistake: { wrong: "By December, she will have worked here for ten years (duration focus).", right: "By December, she will have been working here for ten years." },
    examples: [
      "By exam morning, I will have been preparing consistently for nine intense days.",
      "By 2030, Copenhagen will have been expanding cycling lanes for over fifty years.",
      "By June, he will have been researching microplastics for nearly four years.",
      "How long will you have been living in your current city by next year?",
    ],
  },
];

export const WORD_FORMATION_RULES: WordFormationRule[] = [
  {
    title: "Noun-Making Suffixes (Turn verbs/adjectives into nouns)",
    explanation: "Academic writing loves nominalization — turning simple actions into crisp noun phrases (e.g., 'decide' → 'decision', 'expand' → 'expansion').",
    items: [
      { affix: "-tion / -sion / -ation", creates: "Action or concept noun", examples: ["educate → education", "expand → expansion", "allocate → allocation", "mitigate → mitigation"] },
      { affix: "-ment", creates: "Result or process noun", examples: ["develop → development", "implement → implementation", "invest → investment", "employ → employment"] },
      { affix: "-ity / -ness", creates: "Quality / state noun", examples: ["resilient → resilience", "stable → stability", "aware → awareness", "diverse → diversity"] },
      { affix: "-ance / -ence", creates: "State / condition noun", examples: ["depend → dependence", "perform → performance", "significant → significance", "tolerate → tolerance"] },
    ],
  },
  {
    title: "Verb-Making Suffixes & Prefixes",
    explanation: "Use these to turn adjectives or nouns into strong academic action verbs.",
    items: [
      { affix: "-ize / -ise", creates: "Cause to become", examples: ["modern → modernize", "incentive → incentivize", "urban → urbanize", "prior → prioritize"] },
      { affix: "-ify", creates: "Make or convert into", examples: ["simple → simplify", "diverse → diversify", "just → justify", "class → classify"] },
      { affix: "en- / -en", creates: "Strengthen / make", examples: ["strong → strengthen", "wide → widen", "danger → endanger", "sure → ensure"] },
    ],
  },
  {
    title: "Adjective & Adverb Builders",
    explanation: "Pair precise adjectives with nouns and -ly adverbs with verbs in Task 1 & 2.",
    items: [
      { affix: "-al / -ic / -ive", creates: "Descriptive adjective", examples: ["economy → economic", "environment → environmental", "effect → effective", "culture → cultural"] },
      { affix: "-able / -ible", creates: "Capable of being", examples: ["sustain → sustainable", "access → accessible", "afford → affordable", "rely → reliable"] },
      { affix: "-less / -ful", creates: "Without / full of", examples: ["harm → harmless / harmful", "care → careless / careful", "use → useless / useful"] },
      { affix: "-ly", creates: "Manner / degree adverb", examples: ["sharp → sharply", "substantial → substantially", "marginal → marginally", "steady → steadily"] },
    ],
  },
  {
    title: "Negative Prefixes (Create opposites instantly!)",
    explanation: "Essential for Reading paraphrase recognition — IELTS loves swapping 'not fair' with 'unfair' or 'inequitable'.",
    items: [
      { affix: "un- / in-", creates: "Not / opposite", examples: ["fair → unfair", "stable → unstable", "equitable → inequitable", "sufficient → insufficient"] },
      { affix: "im- / il- / ir-", creates: "Not (before p/m, l, r)", examples: ["possible → impossible", "legal → illegal", "regular → irregular", "relevant → irrelevant"] },
      { affix: "dis- / mis- / non-", creates: "Reverse / wrongly / not", examples: ["agree → disagree", "lead → mislead", "renewable → non-renewable", "inform → misinform"] },
    ],
  },
];

export const WORD_FAMILIES: WordFamilyRow[] = [
  { noun: "economy / economics", verb: "economize", adjective: "economic / economical", adverb: "economically" },
  { noun: "sustainability", verb: "sustain", adjective: "sustainable", adverb: "sustainably" },
  { noun: "significance", verb: "signify", adjective: "significant", adverb: "significantly" },
  { noun: "fluctuation", verb: "fluctuate", adjective: "fluctuating", adverb: "—" },
  { noun: "innovation", verb: "innovate", adjective: "innovative", adverb: "innovatively" },
  { noun: "reliance / reliability", verb: "rely", adjective: "reliable / reliant", adverb: "reliably" },
  { noun: "benefit", verb: "benefit", adjective: "beneficial", adverb: "beneficially" },
  { noun: "access / accessibility", verb: "access", adjective: "accessible", adverb: "accessibly" },
  { noun: "dominance", verb: "dominate", adjective: "dominant / predominant", adverb: "predominantly" },
  { noun: "vulnerability", verb: "—", adjective: "vulnerable", adverb: "vulnerably" },
  { noun: "regulation", verb: "regulate", adjective: "regulatory / regulated", adverb: "—" },
  { noun: "productivity", verb: "produce", adjective: "productive", adverb: "productively" },
];

export const QUESTION_RULES: QuestionRule[] = [
  {
    title: "1. Yes / No Questions (Auxiliary First)",
    formula: "Do / Does / Did / Am / Is / Are / Was / Were / Have / Has / Can / Should + Subject + Verb?",
    whenToUse: "When the answer is simply Yes or No.",
    examples: [
      "Do electric cars lower urban pollution?",
      "Has your city expanded its metro network?",
      "Should governments tax sugary drinks?",
    ],
    trap: "Never say 'Does she likes coffee?' — after do/does/did, ALWAYS use base V1 ('like')!",
  },
  {
    title: "2. Wh- Object Questions (Asking about the receiver/detail)",
    formula: "Wh-word (What / Where / When / Why / How / Which) + Auxiliary + Subject + Main Verb?",
    whenToUse: "Most everyday & Speaking interview questions.",
    examples: [
      "Why do teenagers spend so much time online?",
      "How has remote work changed office demand?",
      "Which strategy helped you improve reading speed?",
    ],
    trap: "Don't forget the auxiliary! Wrong: 'Why you prefer mornings?' → Right: 'Why do you prefer mornings?'",
  },
  {
    title: "3. Subject Questions (Asking WHO/WHAT did the action)",
    formula: "Who / What / Which + Main Verb (NO do/does/did!)",
    whenToUse: "When the Wh-word IS the subject performing the verb.",
    examples: [
      "What caused the sudden surge in solar capacity?",
      "Who invented standardized railway timetables?",
      "Which sector consumed the most water in Europe?",
    ],
    trap: "Compare: 'Who called you?' (subject — NO did) vs 'Who did you call?' (object — NEEDS did).",
  },
  {
    title: "4. Indirect / Polite Questions (Band 8+ Speaking & Letters)",
    formula: "Could you tell me / I wonder / Do you know + Wh-word + Subject + Verb (statement order!)",
    whenToUse: "Formal General Task 1 letters and polite Speaking interactions.",
    examples: [
      "Could you tell me when the next course begins?",
      "I would like to know whether the fee includes study materials.",
      "Do you think automation will create new jobs?",
    ],
    trap: "Inside indirect questions, DO NOT invert! Wrong: 'Can you tell me where is the station?' → Right: 'where the station is.'",
  },
  {
    title: "5. Tag Questions (Confirming in natural speech)",
    formula: "Positive statement + negative tag?  |  Negative statement + positive tag?",
    whenToUse: "Natural conversational English in Speaking Parts 1–3.",
    examples: [
      "Public transit is getting faster, isn't it?",
      "You haven't taken the IELTS before, have you?",
      "Remote work saves commuting time, doesn't it?",
    ],
    trap: "Use 'aren't I?' for 'I am' ('I'm on track for Band 8, aren't I?').",
  },
  {
    title: "6. Rhetorical / Analytical Questions in Essays",
    formula: "Sparse & sharp — usually better converted to indirect noun clauses in formal Task 2!",
    whenToUse: "Use direct questions sparingly; Academic essays prefer statements like 'Whether governments should intervene remains debated.'",
    examples: [
      "Direct (Speaking): Should schools ban smartphones?",
      "Academic (Task 2): Whether schools should prohibit smartphones remains a contentious issue.",
    ],
    trap: "Overusing direct questions in Task 2 makes the essay sound conversational rather than academic.",
  },
];

export const STRUCTURE_LESSONS: StructureLesson[] = [
  {
    title: "Conditionals (Zero, 1st, 2nd, 3rd & Mixed)",
    bandBoost: "GRA Band 8+",
    formula: "0: If + V1, V1 | 1st: If + V1, will + V1 | 2nd: If + V2, would + V1 | 3rd: If + had V3, would have V3",
    summary: "Essential for Cause-Effect reasoning in Task 2 and hypothetical answers in Speaking Part 3.",
    examples: [
      "1st (Real): If cities invest in cycling lanes, traffic emissions will fall.",
      "2nd (Hypothetical): If governments subsidized rail fares, more commuters would ditch cars.",
      "3rd (Past regret): If policymakers had acted earlier, flood damage would have been lower.",
    ],
    mistake: { wrong: "If I will have time, I will practice.", right: "If I have time, I will practice. (No 'will' in the if-clause!)" },
  },
  {
    title: "Passive Voice (Process Diagrams & Formal Tone)",
    bandBoost: "Task 1 Essential",
    formula: "Subject + be (correct tense) + V3 (+ by agent)",
    summary: "Mandatory for IELTS Task 1 manufacturing/process diagrams and objective academic reports.",
    examples: [
      "First, raw coffee beans are harvested and sorted by size.",
      "A comprehensive framework has been implemented across twelve cities.",
      "Solar energy is converted into usable electricity before being fed into the grid.",
    ],
    mistake: { wrong: "The waste is recycle into paper.", right: "The waste is recycled into paper." },
  },
  {
    title: "Relative Clauses (Defining vs Non-Defining)",
    bandBoost: "GRA Band 8+",
    formula: "...noun + which / who / whose / where / that + clause",
    summary: "Turn two short chop-chop sentences into one fluid complex Band 8 sentence.",
    examples: [
      "Non-defining (extra info, WITH commas): Copenhagen, which pioneered sponge parks, cut cooling demand by 20%.",
      "Defining (essential, NO commas): Students who review mistakes daily improve twice as fast.",
      "Whose (possession): Nations whose grids rely on storage handle winter peaks better.",
    ],
    mistake: { wrong: "My city, that has three rivers, is green.", right: "My city, which has three rivers, is green. (Never use 'that' after a comma!)" },
  },
  {
    title: "Inversion & Cleft Sentences (Band 8.5–9 Polish)",
    bandBoost: "GRA Band 9",
    formula: "Not only + aux + S + V, but also...  |  What + S + V + is...",
    summary: "One well-placed inversion or cleft sentence in a Task 2 essay or Part 2 talk wows examiners.",
    examples: [
      "Not only does public transit cut emissions, but it also lowers commuting costs.",
      "Rarely do isolated pilot schemes capture every real-world interaction.",
      "What truly separates Band 8 writers is clarity of structure, not obscure vocabulary.",
    ],
    mistake: { wrong: "Not only public transit cuts emissions...", right: "Not only does public transit cut emissions..." },
  },
  {
    title: "Hedging & Academic Modals",
    bandBoost: "Task 2 / Part 3",
    formula: "tend to | appear to | may / might / could | is likely to | arguably",
    summary: "Avoid extreme claims ('All people hate cars'). Band 8+ writers qualify claims realistically.",
    examples: [
      "Excessive screen exposure tends to disrupt adolescent sleep cycles.",
      "A four-day week may boost software productivity, though healthcare faces distinct constraints.",
    ],
  },
  {
    title: "Articles (a / an / the) & Countable/Uncountable",
    bandBoost: "Zero-Error Accuracy",
    formula: "Uncountable (NO -s, NO a/an): advice, information, research, equipment, traffic, pollution, knowledge, infrastructure",
    summary: "Fixing just article & plural errors often jumps Grammar from Band 7.0 straight to Band 8.0!",
    examples: [
      "Useful research (NOT 'a research' / 'researches') supports eight hours of sleep.",
      "The government should invest in infrastructure (NOT 'infrastructures').",
    ],
    mistake: { wrong: "She gave me a good advice and many informations.", right: "She gave me good advice and plenty of information." },
  },
];

export const GRAMMAR_QUIZ: GrammarQuestion[] = [
  // TENSES (18)
  { id: "t1", category: "TENSES", topic: "Present Perfect vs Past Simple", type: "MCQ", prompt: "Over the past ten years, renewable energy ________ from 19% to 47%.", options: ["rose", "has risen", "is rising", "had rise"], answer: "has risen", explanation: "'Over the past ten years' connects past up to NOW → Present Perfect (has/have + V3)." },
  { id: "t2", category: "TENSES", topic: "Past Simple (Task 1)", type: "MCQ", prompt: "In 2018, Asia ________ 26% of its electricity from renewables.", options: ["has generated", "generates", "generated", "was generate"], answer: "generated", explanation: "Specific finished past year ('In 2018') → Past Simple." },
  { id: "t3", category: "TENSES", topic: "Past Perfect", type: "MCQ", prompt: "By 2022, digital loans ________ physical library visits.", options: ["have overtaken", "had overtaken", "overtake", "will overtake"], answer: "had overtaken", explanation: "'By [past year]' describes an action completed BEFORE that past point → Past Perfect." },
  { id: "t4", category: "TENSES", topic: "Future Perfect", type: "MCQ", prompt: "By January 5, I ________ all ten full mock exams.", options: ["will complete", "will have completed", "completed", "am completing"], answer: "will have completed", explanation: "Completed BEFORE a future deadline ('By January 5') → Future Perfect (will have + V3)." },
  { id: "t5", category: "TENSES", topic: "Present Simple (3rd person)", type: "FILL_BLANK", prompt: "Complete with correct verb form: Chronic stress often ________ (undermine) memory recall.", answer: "undermines", acceptedAnswers: ["undermines"], explanation: "Singular uncountable subject 'Chronic stress' + general truth → Present Simple + '-s'." },
  { id: "t6", category: "TENSES", topic: "Present Perfect Continuous", type: "MCQ", prompt: "She ________ for her IELTS exam since early December.", options: ["is preparing", "prepares", "has been preparing", "prepared"], answer: "has been preparing", explanation: "'Since early December' emphasizes ongoing duration up to NOW → Present Perfect Continuous." },
  { id: "t7", category: "TENSES", topic: "Past Continuous + Past Simple", type: "MCQ", prompt: "While I ________ to the BBC podcast, I wrote down five new collocations.", options: ["listened", "was listening", "have listened", "am listening"], answer: "was listening", explanation: "Ongoing background past action interrupted by a shorter event → Past Continuous." },
  { id: "t8", category: "TENSES", topic: "Future Continuous", type: "MCQ", prompt: "This time next week, I ________ my Reading passages inside the exam hall.", options: ["will take", "will be taking", "take", "took"], answer: "will be taking", explanation: "Action in progress at a specific future moment → Future Continuous (will be + V-ing)." },
  { id: "t9", category: "TENSES", topic: "Stative Verb Trap", type: "MCQ", prompt: "Which sentence is grammatically CORRECT?", options: ["I am believing that education matters.", "I believe that education matters.", "I believing that education matters.", "I am believe that education matters."], answer: "I believe that education matters.", explanation: "'Believe' is a stative verb (state, not action) — never used in continuous form." },
  { id: "t10", category: "TENSES", topic: "Present Continuous Trend", type: "MCQ", prompt: "Nowadays, more urban commuters ________ to electric bicycles.", options: ["switch", "are switching", "switched", "had switched"], answer: "are switching", explanation: "'Nowadays' highlights an ongoing current shift → Present Continuous." },
  { id: "t11", category: "TENSES", topic: "Past Perfect Continuous", type: "MCQ", prompt: "He felt exhausted because he ________ essays for four straight hours.", options: ["writes", "has been writing", "had been writing", "was write"], answer: "had been writing", explanation: "Past condition caused by continuous action before it → Past Perfect Continuous." },
  { id: "t12", category: "TENSES", topic: "Future Simple vs Present in Time Clause", type: "MCQ", prompt: "As soon as the server ________ live, I will test it on my iPhone.", options: ["will go", "goes", "went", "going"], answer: "goes", explanation: "After time conjunctions (as soon as, when, before, until), use Present Simple, NOT 'will'!" },
  { id: "t13", category: "TENSES", topic: "Past Simple Negative", type: "FILL_BLANK", prompt: "Complete: Last week, he ________ (not / check) his plural endings carefully.", answer: "did not check", acceptedAnswers: ["did not check", "didn't check"], explanation: "Past Simple negative uses did not / didn't + base verb (V1)." },
  { id: "t14", category: "TENSES", topic: "Future Perfect Continuous", type: "MCQ", prompt: "By 2030, the city ________ clean-air policies for two decades.", options: ["will enforce", "will have been enforcing", "enforced", "has enforced"], answer: "will have been enforcing", explanation: "Duration ('for two decades') continuing up to a future point ('By 2030') → Future Perfect Continuous." },
  { id: "t15", category: "TENSES", topic: "Present Simple for Task 1", type: "MCQ", prompt: "The bar chart ________ how household income is split (no year shown).", options: ["showed", "shows", "had shown", "will showing"], answer: "shows", explanation: "Always introduce a Task 1 chart using Present Simple ('shows', 'illustrates', 'compares')." },
  { id: "t16", category: "TENSES", topic: "Past Simple vs Present Perfect", type: "MCQ", prompt: "I ________ my first diagnostic mock test yesterday evening.", options: ["have taken", "took", "had take", "taking"], answer: "took", explanation: "'Yesterday evening' is a finished past time → Past Simple." },

  // WORD CREATION (14)
  { id: "w1", category: "WORD_CREATION", topic: "Noun Formation", type: "FILL_BLANK", prompt: "Convert the verb 'implement' into a NOUN: Full ________ takes around six months.", answer: "implementation", acceptedAnswers: ["implementation"], explanation: "Add '-ation' to form the noun: implement → implementation." },
  { id: "w2", category: "WORD_CREATION", topic: "Adjective Choice", type: "MCQ", prompt: "Electric rail is an ________ viable alternative to short-haul flights.", options: ["economy", "economic", "economical", "economically"], answer: "economically", explanation: "Modify the adjective 'viable' using an ADVERB → economically." },
  { id: "w3", category: "WORD_CREATION", topic: "Economic vs Economical", type: "MCQ", prompt: "Choosing a hybrid car is very ________ because it saves fuel.", options: ["economic", "economical", "economy", "economize"], answer: "economical", explanation: "'Economical' = saves money/resources. 'Economic' = related to the economy/finance." },
  { id: "w4", category: "WORD_CREATION", topic: "Adverb for Task 1", type: "FILL_BLANK", prompt: "Convert 'substantial' to an ADVERB: Investment grew ________ after 2020.", answer: "substantially", acceptedAnswers: ["substantially"], explanation: "Adjectives ending in -al add -ly → substantially." },
  { id: "w5", category: "WORD_CREATION", topic: "Negative Prefix", type: "MCQ", prompt: "Which negative prefix forms the opposite of 'equitable'?", options: ["un-", "in-", "im-", "ir-"], answer: "in-", explanation: "equitable → inequitable (unfair/unbalanced)." },
  { id: "w6", category: "WORD_CREATION", topic: "Negative Prefix", type: "MCQ", prompt: "Which prefix forms the opposite of 'responsible'?", options: ["in-", "un-", "ir-", "dis-"], answer: "ir-", explanation: "Words starting with 'r' almost always take 'ir-' (irresponsible, irregular, irrelevant)." },
  { id: "w7", category: "WORD_CREATION", topic: "Noun from Adjective", type: "FILL_BLANK", prompt: "Convert 'resilient' to a NOUN: Cities need greater climate ________.", answer: "resilience", acceptedAnswers: ["resilience"], explanation: "resilient (adj) → resilience (noun)." },
  { id: "w8", category: "WORD_CREATION", topic: "Verb Formation", type: "MCQ", prompt: "Which word is the VERB form of 'incentive'?", options: ["incentively", "incentivize", "incentivation", "incentivic"], answer: "incentivize", explanation: "Add '-ize' to create the academic verb: incentivize." },
  { id: "w9", category: "WORD_CREATION", topic: "Part of Speech", type: "MCQ", prompt: "In 'Urban parks offer significant benefits', what part of speech is 'significant'?", options: ["Noun", "Verb", "Adjective", "Adverb"], answer: "Adjective", explanation: "It describes the noun 'benefits' → adjective." },
  { id: "w10", category: "WORD_CREATION", topic: "Uncountable Noun", type: "MCQ", prompt: "Which sentence uses the noun correctly?", options: ["Cities need modern infrastructures.", "Cities need modern infrastructure.", "Cities need an infrastructure.", "Cities need many infrastructures."], answer: "Cities need modern infrastructure.", explanation: "'Infrastructure' is uncountable — never add '-s' or 'a/an'." },
  { id: "w11", category: "WORD_CREATION", topic: "Adjective Formation", type: "FILL_BLANK", prompt: "Convert 'sustain' to an ADJECTIVE: Solar power is a ________ energy source.", answer: "sustainable", acceptedAnswers: ["sustainable"], explanation: "sustain → sustainable (adj)." },
  { id: "w12", category: "WORD_CREATION", topic: "Verb from Adjective", type: "MCQ", prompt: "What is the verb form meaning 'to make broader/wider'?", options: ["widely", "width", "widen", "widering"], answer: "widen", explanation: "Add '-en' to wide → widen (verb)." },

  // QUESTION CREATION (12)
  { id: "q1", category: "QUESTIONS", topic: "Indirect Question Word Order", type: "MCQ", prompt: "Choose the CORRECT polite question:", options: ["Could you tell me where is the test center?", "Could you tell me where the test center is?", "Could you tell me where does the test center?", "Could you tell me is where the test center?"], answer: "Could you tell me where the test center is?", explanation: "Indirect questions keep STATEMENT order (subject + verb), never inverted." },
  { id: "q2", category: "QUESTIONS", topic: "Subject Question", type: "MCQ", prompt: "Which question correctly asks about the CAUSE of the rise?", options: ["What did cause the rise?", "What caused the rise?", "What does caused the rise?", "What is cause the rise?"], answer: "What caused the rise?", explanation: "Subject questions (What/Who IS the subject) do NOT use do/does/did!" },
  { id: "q3", category: "QUESTIONS", topic: "Object Question", type: "MCQ", prompt: "Choose the correct Wh- question:", options: ["Why you prefer studying in the morning?", "Why do you prefer studying in the morning?", "Why does you prefer studying in the morning?", "Why are you prefer studying in the morning?"], answer: "Why do you prefer studying in the morning?", explanation: "Object/reason Wh- questions in Present Simple require 'do/does + subject + V1'." },
  { id: "q4", category: "QUESTIONS", topic: "Tag Question", type: "FILL_BLANK", prompt: "Complete the tag question: Public transport saves time, ________ it?", answer: "doesn't", acceptedAnswers: ["doesn't", "does not"], explanation: "Positive Present Simple with singular subject 'Public transport' → negative tag 'doesn't it?'." },
  { id: "q5", category: "QUESTIONS", topic: "Tag Question (I am)", type: "MCQ", prompt: "I am improving my grammar quickly, ________?", options: ["amn't I", "aren't I", "isn't I", "don't I"], answer: "aren't I", explanation: "The fixed English tag for 'I am' is always 'aren't I?'." },
  { id: "q6", category: "QUESTIONS", topic: "Tag Question (Negative)", type: "MCQ", prompt: "You haven't tried Mock #3 yet, ________?", options: ["haven't you", "have you", "did you", "do you"], answer: "have you", explanation: "Negative statement → POSITIVE tag using the same auxiliary ('have you?')." },
  { id: "q7", category: "QUESTIONS", topic: "Past Question Base Verb", type: "MCQ", prompt: "Which sentence is correct?", options: ["Did she finished Task 2 on time?", "Did she finish Task 2 on time?", "Does she finished Task 2 on time?", "Did she finishes Task 2 on time?"], answer: "Did she finish Task 2 on time?", explanation: "After 'Did', ALWAYS return the main verb to base V1 ('finish')." },
  { id: "q8", category: "QUESTIONS", topic: "Indirect Yes/No Question", type: "MCQ", prompt: "Choose the correct formal General Training letter sentence:", options: ["I wonder if is parking free.", "I would like to know whether parking is free.", "I want know that parking is free?", "Please tell me is parking free."], answer: "I would like to know whether parking is free.", explanation: "Use 'whether/if + subject + verb' for formal indirect Yes/No questions." },
  { id: "q9", category: "QUESTIONS", topic: "Subject vs Object", type: "MCQ", prompt: "'Who ________ you the IELTS book?' (You want the giver's name)", options: ["did give", "gave", "does gave", "give did"], answer: "gave", explanation: "'Who' is the subject performing the giving → NO 'did', use 'gave'." },
  { id: "q10", category: "QUESTIONS", topic: "Formal Essay Conversion", type: "MCQ", prompt: "Which sounds most academic for Writing Task 2?", options: ["Why should we ban cars?", "Whether central cities should ban private cars remains widely debated.", "Don't you think cars are bad?", "Cars bad, right?"], answer: "Whether central cities should ban private cars remains widely debated.", explanation: "Band 8+ essays convert conversational questions into objective noun clauses." },

  // BAND 8 STRUCTURES (12)
  { id: "s1", category: "STRUCTURES", topic: "First Conditional", type: "MCQ", prompt: "If governments ________ renewable grids, emissions will decline.", options: ["will subsidize", "subsidize", "subsidized", "subsidizing"], answer: "subsidize", explanation: "1st Conditional: If + Present Simple, will + V1." },
  { id: "s2", category: "STRUCTURES", topic: "Second Conditional", type: "MCQ", prompt: "If tuition were free, more disadvantaged students ________ attend university.", options: ["will", "would", "had", "can to"], answer: "would", explanation: "2nd Conditional (hypothetical): If + Past Simple/were, would + V1." },
  { id: "s3", category: "STRUCTURES", topic: "Third Conditional", type: "MCQ", prompt: "If they ________ earlier, the flood damage would have been minimal.", options: ["acted", "had acted", "would act", "have acted"], answer: "had acted", explanation: "3rd Conditional (unreal past): If + had V3, would have V3." },
  { id: "s4", category: "STRUCTURES", topic: "Passive Voice (Process)", type: "FILL_BLANK", prompt: "Complete passive: After harvesting, the coffee beans ________ (sort) by weight.", answer: "are sorted", acceptedAnswers: ["are sorted"], explanation: "Present Simple Passive for process diagrams: am/is/are + V3." },
  { id: "s5", category: "STRUCTURES", topic: "Relative Clause (Comma rule)", type: "MCQ", prompt: "Copenhagen, ________ pioneered green roofs, lowered summer heat.", options: ["that", "which", "what", "who"], answer: "which", explanation: "Never use 'that' in a non-defining clause after a comma — use 'which' for things!" },
  { id: "s6", category: "STRUCTURES", topic: "Inversion", type: "MCQ", prompt: "Not only ________ traffic congestion, but it also cuts air pollution.", options: ["public transit reduces", "does public transit reduce", "public transit reduce", "reduces public transit"], answer: "does public transit reduce", explanation: "Starting with 'Not only' triggers question-style inversion: aux + subject + V1." },
  { id: "s7", category: "STRUCTURES", topic: "Preposition Collocation", type: "MCQ", prompt: "Quiet sunlit libraries are highly conducive ________ deep focus.", options: ["for", "to", "with", "at"], answer: "to", explanation: "Fixed Band 8 collocation: 'conducive TO + noun/-ing'." },
  { id: "s8", category: "STRUCTURES", topic: "Uncountable Nouns", type: "MCQ", prompt: "Choose the sentence with ZERO grammar errors:", options: ["She shared a helpful advice.", "She shared helpful advices.", "She shared some helpful advice.", "She shared many helpful advice."], answer: "She shared some helpful advice.", explanation: "'Advice' is uncountable — use 'some helpful advice' or 'a piece of advice'." },
  { id: "s9", category: "STRUCTURES", topic: "Contrast Connector", type: "MCQ", prompt: "________ the high upfront cost, solar panels pay back rapidly.", options: ["Although", "Despite", "However", "Whereas"], answer: "Despite", explanation: "'Despite' + NOUN phrase; 'Although' / 'Whereas' need a full subject + verb clause." },
  { id: "s10", category: "STRUCTURES", topic: "Cleft Sentence", type: "MCQ", prompt: "________ truly boosts Writing scores is logical paragraph structure.", options: ["That", "What", "Which", "How much"], answer: "What", explanation: "Wh-cleft sentence: 'What + verb clause + is + focus'." },

  // ERROR CORRECTION (10)
  { id: "e1", category: "ERROR_FIX", topic: "Subject-Verb Agreement", type: "MCQ", prompt: "Fix: 'The number of remote workers have surged sharply.'", options: ["have → has", "workers → worker", "sharply → sharp", "surged → surging"], answer: "have → has", explanation: "'THE number of' is ALWAYS singular → 'has surged'." },
  { id: "e2", category: "ERROR_FIX", topic: "Double Negative / Auxiliary", type: "MCQ", prompt: "Fix: 'She didn't went to the exam center yesterday.'", options: ["went → go", "didn't → don't", "center → centers", "yesterday → tomorrow"], answer: "went → go", explanation: "After 'didn't', always use base verb V1 → 'didn't go'." },
  { id: "e3", category: "ERROR_FIX", topic: "Preposition Trap", type: "MCQ", prompt: "Fix: 'Poor sleep is detrimental for academic focus.'", options: ["for → to", "is → are", "academic → academically", "focus → focuses"], answer: "for → to", explanation: "Correct collocation is 'detrimental TO'." },
  { id: "e4", category: "ERROR_FIX", topic: "Comma Splice", type: "MCQ", prompt: "Fix: 'Cities are growing fast, housing is getting expensive.'", options: ["Replace comma with '; consequently,' or '. As a result,'", "Remove the comma completely", "Add another comma after 'fast'", "Change 'is' to 'be'"], answer: "Replace comma with '; consequently,' or '. As a result,'", explanation: "Two independent clauses cannot be joined by just a comma (comma splice!)." },
  { id: "e5", category: "ERROR_FIX", topic: "Pluralization", type: "MCQ", prompt: "Fix: 'Researchers gathered many useful informations.'", options: ["informations → information", "many → few", "useful → usefully", "gathered → gather"], answer: "informations → information", explanation: "'Information' is uncountable — never add '-s' (also use 'much/plenty of')." },
  { id: "e6", category: "ERROR_FIX", topic: "Article Error", type: "MCQ", prompt: "Fix: 'He is preparing for an university interview.'", options: ["an → a", "preparing → prepare", "interview → interviews", "for → to"], answer: "an → a", explanation: "'University' starts with a /j/ consonant sound ('yoo'), so use 'a university'!" },
  { id: "e7", category: "ERROR_FIX", topic: "Although + But Trap", type: "MCQ", prompt: "Fix: 'Although rail is expensive, but it reduces traffic.'", options: ["Remove 'but'", "Remove 'expensive'", "Change 'it' to 'they'", "Change 'Although' to 'Because'"], answer: "Remove 'but'", explanation: "Never use 'although' and 'but' in the same sentence in English!" },
  { id: "e8", category: "ERROR_FIX", topic: "Tense Error", type: "MCQ", prompt: "Fix: 'I am living in Ahmedabad since 2019.'", options: ["am living → have been living", "since → for", "in → at", "2019 → tomorrow"], answer: "am living → have been living", explanation: "'Since 2019' requires Present Perfect (Continuous), not Present Continuous." },
];
