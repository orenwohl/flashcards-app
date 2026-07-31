export interface VocabPair {
  hebrew: string;
  english: string;
}

export interface VocabEntry {
  level: string; // must match a TAXONOMY level name
  type: number | null; // 1-based pack number; null for single-pack levels
  pairs: VocabPair[];
}

export const VOCABULARY: VocabEntry[] = [
  // ─── Foundation tier: survival basics ───
  {
    level: 'Red',
    type: null,
    pairs: [
      { hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
      { hebrew: 'תּוֹדָה', english: 'Thank you' },
      { hebrew: 'בְּבַקָּשָׁה', english: 'Please / You’re welcome' },
      { hebrew: 'כֵּן', english: 'Yes' },
      { hebrew: 'לֹא', english: 'No' },
      { hebrew: 'מַיִם', english: 'Water' },
      { hebrew: 'לֶחֶם', english: 'Bread' },
      { hebrew: 'בַּיִת', english: 'House' },
      { hebrew: 'אַבָּא', english: 'Dad' },
      { hebrew: 'אִמָּא', english: 'Mom' },
    ],
  },
  {
    level: 'Orange',
    type: null,
    pairs: [
      { hebrew: 'אֶחָד', english: 'One' },
      { hebrew: 'שְׁתַּיִם', english: 'Two' },
      { hebrew: 'שָׁלוֹשׁ', english: 'Three' },
      { hebrew: 'אַרְבַּע', english: 'Four' },
      { hebrew: 'חָמֵשׁ', english: 'Five' },
      { hebrew: 'שֵׁשׁ', english: 'Six' },
      { hebrew: 'שֶׁבַע', english: 'Seven' },
      { hebrew: 'שְׁמוֹנֶה', english: 'Eight' },
      { hebrew: 'תֵּשַׁע', english: 'Nine' },
      { hebrew: 'עֶשֶׂר', english: 'Ten' },
    ],
  },
  {
    level: 'Pink',
    type: null,
    pairs: [
      { hebrew: 'תַּפּוּחַ', english: 'Apple' },
      { hebrew: 'בָּנָנָה', english: 'Banana' },
      { hebrew: 'גְּבִינָה', english: 'Cheese' },
      { hebrew: 'בֵּיצָה', english: 'Egg' },
      { hebrew: 'עוּגָה', english: 'Cake' },
      { hebrew: 'מָרָק', english: 'Soup' },
      { hebrew: 'סָלָט', english: 'Salad' },
      { hebrew: 'דָּג', english: 'Fish' },
      { hebrew: 'עוֹף', english: 'Chicken' },
      { hebrew: 'אֹרֶז', english: 'Rice' },
    ],
  },
  {
    level: 'Yellow',
    type: null,
    pairs: [
      { hebrew: 'מִשְׁפָּחָה', english: 'Family' },
      { hebrew: 'אָח', english: 'Brother' },
      { hebrew: 'אָחוֹת', english: 'Sister' },
      { hebrew: 'סַבָּא', english: 'Grandpa' },
      { hebrew: 'סַבְתָּא', english: 'Grandma' },
      { hebrew: 'חֶדֶר', english: 'Room' },
      { hebrew: 'מִטָּה', english: 'Bed' },
      { hebrew: 'שֻׁלְחָן', english: 'Table' },
      { hebrew: 'כִּסֵּא', english: 'Chair' },
      { hebrew: 'דֶּלֶת', english: 'Door' },
    ],
  },

  // ─── Flow tier: conversational verbs, feelings, daily life ───
  {
    level: 'Light Blue',
    type: null,
    pairs: [
      { hebrew: 'לָלֶכֶת', english: 'To go / walk' },
      { hebrew: 'לָבוֹא', english: 'To come' },
      { hebrew: 'לֶאֱכֹל', english: 'To eat' },
      { hebrew: 'לִשְׁתּוֹת', english: 'To drink' },
      { hebrew: 'לִישֹׁן', english: 'To sleep' },
      { hebrew: 'לַעֲבֹד', english: 'To work' },
      { hebrew: 'לִלְמֹד', english: 'To study' },
      { hebrew: 'לְדַבֵּר', english: 'To speak' },
      { hebrew: 'לִקְנוֹת', english: 'To buy' },
      { hebrew: 'לִרְאוֹת', english: 'To see' },
    ],
  },
  {
    level: 'Blue',
    type: null,
    pairs: [
      { hebrew: 'שָׂמֵחַ', english: 'Happy' },
      { hebrew: 'עָצוּב', english: 'Sad' },
      { hebrew: 'עָיֵף', english: 'Tired' },
      { hebrew: 'כּוֹעֵס', english: 'Angry' },
      { hebrew: 'מוּדְאָג', english: 'Worried' },
      { hebrew: 'נִרְגָּשׁ', english: 'Excited' },
      { hebrew: 'רָעֵב', english: 'Hungry' },
      { hebrew: 'צָמֵא', english: 'Thirsty' },
      { hebrew: 'מְבֻלְבָּל', english: 'Confused' },
      { hebrew: 'גֵּאֶה', english: 'Proud' },
    ],
  },
  {
    level: 'Lime',
    type: null,
    pairs: [
      { hebrew: 'לְדַעְתִּי', english: 'In my opinion' },
      { hebrew: 'אֲנִי חוֹשֵׁב', english: 'I think' },
      { hebrew: 'אוּלַי', english: 'Maybe' },
      { hebrew: 'בֶּטַח', english: 'Sure / Of course' },
      { hebrew: 'לְפִי דַּעְתְּךָ', english: 'According to your opinion' },
      { hebrew: 'אֲנִי מַסְכִּים', english: 'I agree' },
      { hebrew: 'אֲנִי לֹא בְּטוּחַ', english: 'I’m not sure' },
      { hebrew: 'בֶּאֱמֶת', english: 'Really / Truly' },
      { hebrew: 'לְמַעֲשֶׂה', english: 'Actually / In fact' },
      { hebrew: 'מִצַּד שֵׁנִי', english: 'On the other hand' },
    ],
  },
  {
    level: 'Green',
    type: null,
    pairs: [
      { hebrew: 'אֵיפֹה הַשֵּׁרוּתִים', english: 'Where is the bathroom' },
      { hebrew: 'כַּמָּה זֶה עוֹלֶה', english: 'How much does it cost' },
      { hebrew: 'אֶפְשָׁר לְקַבֵּל חֶשְׁבּוֹן', english: 'Can I get the bill' },
      { hebrew: 'אֲנִי צָרִיךְ עֶזְרָה', english: 'I need help' },
      { hebrew: 'אֵיךְ מַגִּיעִים לְ', english: 'How do you get to' },
      { hebrew: 'יֵשׁ מָקוֹם פָּנוּי', english: 'Is there an available spot' },
      { hebrew: 'אֶפְשָׁר לְשַׁלֵּם בְּכַרְטִיס', english: 'Can I pay by card' },
      { hebrew: 'אֲנִי מְאַחֵר', english: 'I’m running late' },
      { hebrew: 'תּוֹר', english: 'Appointment / Queue' },
      { hebrew: 'קַו אוֹטוֹבּוּס', english: 'Bus line' },
    ],
  },

  // ─── Freedom tier: Dark Green — 4 themed packs ───
  {
    level: 'Dark Green',
    type: 1, // work & career
    pairs: [
      { hebrew: 'קוֹרוֹת חַיִּים', english: 'Résumé / CV' },
      { hebrew: 'רֵאָיוֹן עֲבוֹדָה', english: 'Job interview' },
      { hebrew: 'מַשְׂכֹּרֶת', english: 'Salary' },
      { hebrew: 'הַעֲלָאָה', english: 'Promotion / Raise' },
      { hebrew: 'עֹמֶס בָּעֲבוֹדָה', english: 'Workload' },
      { hebrew: 'עֶסֶק עָצְמָאִי', english: 'Freelance business' },
      { hebrew: 'שְׁחִיקָה', english: 'Burnout' },
      { hebrew: 'עֲמִית לָעֲבוֹדָה', english: 'Coworker' },
      { hebrew: 'יְרִיד תַּעֲסוּקָה', english: 'Job fair' },
      { hebrew: 'מוֹעֲמָדוּת', english: 'Candidacy' },
    ],
  },
  {
    level: 'Dark Green',
    type: 2, // culture & arts
    pairs: [
      { hebrew: 'תַּעֲרוּכָה', english: 'Exhibition' },
      { hebrew: 'הַצָּגַת בְּכוֹרָה', english: 'Premiere' },
      { hebrew: 'יְצִירַת מוֹפֵת', english: 'Masterpiece' },
      { hebrew: 'בִּמָּה', english: 'Stage' },
      { hebrew: 'זֶמֶר עִבְרִי', english: 'Hebrew song (genre)' },
      { hebrew: 'בִּקֹּרֶת אוֹמָנוּת', english: 'Art criticism' },
      { hebrew: 'הַשְׁרָאָה', english: 'Inspiration' },
      { hebrew: 'תִּזְמֹרֶת', english: 'Orchestra' },
      { hebrew: 'קוֹלְנוֹעַ עֲצְמָאִי', english: 'Independent cinema' },
      { hebrew: 'מוֹרֶשֶׁת תַּרְבּוּתִית', english: 'Cultural heritage' },
    ],
  },
  {
    level: 'Dark Green',
    type: 3, // news & society
    pairs: [
      { hebrew: 'כּוֹתֶרֶת רָאשִׁית', english: 'Headline' },
      { hebrew: 'דַּעַת קָהָל', english: 'Public opinion' },
      { hebrew: 'מַשְׁבֵּר כַּלְכָּלִי', english: 'Economic crisis' },
      { hebrew: 'הַפְגָּנָה', english: 'Protest' },
      { hebrew: 'חֲקִיקָה', english: 'Legislation' },
      { hebrew: 'תִּקְשֹׁרֶת חֶבְרָתִית', english: 'Social media' },
      { hebrew: 'שְׁקִיפוּת', english: 'Transparency' },
      { hebrew: 'אִי שִׁוְיוֹן', english: 'Inequality' },
      { hebrew: 'סֶקֶר דֵּעוֹת', english: 'Opinion poll' },
      { hebrew: 'רֶפוֹרְמָה', english: 'Reform' },
    ],
  },
  {
    level: 'Dark Green',
    type: 4, // relationships
    pairs: [
      { hebrew: 'מְחֻיָּבוּת', english: 'Commitment' },
      { hebrew: 'אֵמוּן', english: 'Trust' },
      { hebrew: 'קֶשֶׁר זוּגִי', english: 'Romantic relationship' },
      { hebrew: 'פְּרֵדָה', english: 'Breakup' },
      { hebrew: 'הִתְפַּיְּסוּת', english: 'Reconciliation' },
      { hebrew: 'קִנְאָה', english: 'Jealousy' },
      { hebrew: 'תְּמִיכָה רִגְשִׁית', english: 'Emotional support' },
      { hebrew: 'גְּבוּלוֹת בְּרִיאִים', english: 'Healthy boundaries' },
      { hebrew: 'הֲדָדִיּוּת', english: 'Reciprocity' },
      { hebrew: 'קִרְבָה', english: 'Closeness / Intimacy' },
    ],
  },

  // ─── Freedom tier: Turquoise — 4 themed packs ───
  {
    level: 'Turquoise',
    type: 1, // idioms of everyday speech
    pairs: [
      { hebrew: 'יוֹרֵד גֶּשֶׁם זַלְעֲפוֹת', english: 'It’s pouring rain (idiom)' },
      { hebrew: 'זֶה לֹא הַסּוֹף שֶׁל הָעוֹלָם', english: 'It’s not the end of the world' },
      { hebrew: 'לִשְׁבֹּר אֶת הַקֶּרַח', english: 'To break the ice' },
      { hebrew: 'לָשִׂים יָד עַל הַלֵּב', english: 'To be honest (lit. hand on heart)' },
      { hebrew: 'זֶה לֹא מִסְתַּדֵּר לִי בָּרֹאשׁ', english: 'It doesn’t make sense to me' },
      { hebrew: 'לְקַפֵּל אֶת הַזָּנָב', english: 'To back down (lit. fold the tail)' },
      { hebrew: 'לֹא רוֹאִים אֶת זֶה בְּעַיִן יָפָה', english: 'It’s frowned upon' },
      { hebrew: 'לְהַחֲזִיק אֶת הָרֹאשׁ מֵעַל הַמַּיִם', english: 'To keep one’s head above water' },
      { hebrew: 'לָשִׂים אֶת הָאֶצְבַּע עַל הַנְּקֻדָּה', english: 'To hit the nail on the head' },
      { hebrew: 'לְהוֹרִיד גֹּבַהּ', english: 'To tone it down' },
    ],
  },
  {
    level: 'Turquoise',
    type: 2, // slang
    pairs: [
      { hebrew: 'סַבַּבָּה', english: 'Cool / Alright (slang)' },
      { hebrew: 'אַחְלָה', english: 'Great / Awesome (slang)' },
      { hebrew: 'יָאלְלָה', english: 'Come on / Let’s go' },
      { hebrew: 'סְתָם', english: 'Just kidding / Whatever' },
      { hebrew: 'חֶבֶר’ה', english: 'Guys / Folks (slang)' },
      { hebrew: 'בֶּאֱמֶת?', english: 'Really? (slang emphasis)' },
      { hebrew: 'קֶטַע', english: 'A thing / A whole vibe (slang)' },
      { hebrew: 'דּוֹפֵק', english: 'Awesome / Banging (slang, e.g. "the song slaps")' },
      { hebrew: 'לְהָתְפַּסְפֵּס', english: 'To slip by / get missed (slang, passive)' },
      { hebrew: 'צִ’יל', english: 'Chill / Relaxed (slang, borrowed from English)' },
    ],
  },
  {
    level: 'Turquoise',
    type: 3, // abstract concepts
    pairs: [
      { hebrew: 'תּוֹדָעָה', english: 'Consciousness' },
      { hebrew: 'זֶהוּת', english: 'Identity' },
      { hebrew: 'קִיּוּם', english: 'Existence' },
      { hebrew: 'תַּכְלִית', english: 'Purpose' },
      { hebrew: 'הַכָּרָה', english: 'Recognition / Awareness' },
      { hebrew: 'עֶרְכִּיּוּת', english: 'Sense of values' },
      { hebrew: 'תְּפִיסַת עוֹלָם', english: 'Worldview' },
      { hebrew: 'מוּסָרִיּוּת', english: 'Morality' },
      { hebrew: 'שַׁיָּכוּת', english: 'Belonging' },
      { hebrew: 'הִתְהַוּוּת', english: 'Becoming / Formation' },
    ],
  },
  {
    level: 'Turquoise',
    type: 4, // nuanced emotional vocabulary
    pairs: [
      { hebrew: 'עֲרָגָה', english: 'Longing / Yearning' },
      { hebrew: 'הַשְׁלָמָה', english: 'Acceptance / Coming to terms' },
      { hebrew: 'תִּסְכּוּל', english: 'Frustration' },
      { hebrew: 'הֲקָלָה', english: 'Relief' },
      { hebrew: 'חֶמְלָה', english: 'Compassion' },
      { hebrew: 'בּוּשָׁה', english: 'Shame' },
      { hebrew: 'תִּקְוָה כְּמוּסָה', english: 'Quiet / Hidden hope' },
      { hebrew: 'הִתְרַגְּשׁוּת כְּבוּשָׁה', english: 'Suppressed excitement' },
      { hebrew: 'עֲגָמַת נֶפֶשׁ', english: 'Grief / Heartache' },
      { hebrew: 'שַׁלְוָה', english: 'Serenity' },
    ],
  },

  // ─── Freedom tier: Indigo — 6 themed packs ───
  {
    level: 'Indigo',
    type: 1, // history
    pairs: [
      { hebrew: 'עֲלִיָּה', english: 'Immigration to Israel (aliyah)' },
      { hebrew: 'מַאֲבָק לְעַצְמָאוּת', english: 'Struggle for independence' },
      { hebrew: 'תְּקוּפָה עוֹתְ׳מָאנִית', english: 'Ottoman period' },
      { hebrew: 'הַכְרָזַת עַצְמָאוּת', english: 'Declaration of independence' },
      { hebrew: 'תְּנוּעָה צִיּוֹנִית', english: 'Zionist movement' },
      { hebrew: 'מוֹרֶשֶׁת הִיסְטוֹרִית', english: 'Historical legacy' },
      { hebrew: 'הַגְּלוּת', english: 'The exile / Diaspora' },
      { hebrew: 'חִדּוּשׁ הַשָּׂפָה', english: 'Revival of the language' },
      { hebrew: 'הֶסְכֵּם שָׁלוֹם', english: 'Peace agreement' },
      { hebrew: 'שִׁחְזוּר הִיסְטוֹרִי', english: 'Historical reconstruction' },
    ],
  },
  {
    level: 'Indigo',
    type: 2, // philosophy
    pairs: [
      { hebrew: 'תְּפִיסָה מוּסָרִית', english: 'Moral conception' },
      { hebrew: 'חֹפֶשׁ הַבְּחִירָה', english: 'Free will' },
      { hebrew: 'דּוּגְמָה קִיּוּמִית', english: 'Existential paradigm' },
      { hebrew: 'תּוֹרַת הַכָּרָה', english: 'Epistemology' },
      { hebrew: 'אֶתִיקָה', english: 'Ethics' },
      { hebrew: 'דִּיאָלֶקְטִיקָה', english: 'Dialectics' },
      { hebrew: 'אֲמִתּוּת אוֹבְּיֶקְטִיבִית', english: 'Objective truth' },
      { hebrew: 'רַצְיוֹנָלִיּוּת', english: 'Rationality' },
      { hebrew: 'תַּחְלִיף מַשְׁמָעוּת', english: 'Substitute for meaning' },
      { hebrew: 'סְפֵק פִּילוֹסוֹפִי', english: 'Philosophical doubt' },
    ],
  },
  {
    level: 'Indigo',
    type: 3, // technology
    pairs: [
      { hebrew: 'בִּינָה מְלָאכוּתִית', english: 'Artificial intelligence' },
      { hebrew: 'אַלְגּוֹרִיתְם', english: 'Algorithm' },
      { hebrew: 'אַבְטַחַת סַיְבֶּר', english: 'Cybersecurity' },
      { hebrew: 'שִׁבְבֵי מוֹלִיכִים לְמֶחֱצָה', english: 'Semiconductor chips' },
      { hebrew: 'תַּשְׁתִּית עֲנָנִית', english: 'Cloud infrastructure' },
      { hebrew: 'לְמִידַת מְכוֹנוֹת', english: 'Machine learning' },
      { hebrew: 'הַצְפָּנָה', english: 'Encryption' },
      { hebrew: 'רֶשֶׁת נוֹירוֹנִים', english: 'Neural network' },
      { hebrew: 'זְלִיגַת נְתוּנִים', english: 'Data leak' },
      { hebrew: 'חֶברַת הַזְנֵק', english: 'Startup company' },
    ],
  },
  {
    level: 'Indigo',
    type: 4, // economics & finance
    pairs: [
      { hebrew: 'אִינְפְלַצְיָה', english: 'Inflation' },
      { hebrew: 'שׁוּק הַהוֹן', english: 'Capital market' },
      { hebrew: 'רִבִּית', english: 'Interest (rate)' },
      { hebrew: 'תַּמָּ״ג', english: 'GDP' },
      { hebrew: 'מִיסוּי פְּרוֹגְרֶסִיבִי', english: 'Progressive taxation' },
      { hebrew: 'תַּזְרִים מְזוּמָנִים', english: 'Cash flow' },
      { hebrew: 'הַשְׁקָעָה', english: 'Investment' },
      { hebrew: 'שׁוּק הָעֲבוֹדָה', english: 'Labor market' },
      { hebrew: 'גִּרְעוֹן תַּקְצִיבִי', english: 'Budget deficit' },
      { hebrew: 'תַּנּוּדָתִיּוּת', english: 'Volatility' },
    ],
  },
  {
    level: 'Indigo',
    type: 5, // environment & science
    pairs: [
      { hebrew: 'שִׁנּוּי אַקְלִים', english: 'Climate change' },
      { hebrew: 'קִיּוּמָה בַּת קִיָּמָא', english: 'Sustainability' },
      { hebrew: 'מִגְוָן בִּיּוֹלוֹגִי', english: 'Biodiversity' },
      { hebrew: 'פְּלִיטַת פֶּחְמָן', english: 'Carbon emissions' },
      { hebrew: 'אֶנֶרְגְּיָה מִתְחַדֶּשֶׁת', english: 'Renewable energy' },
      { hebrew: 'הִתְחַמְּמוּת גְּלוֹבָּלִית', english: 'Global warming' },
      { hebrew: 'מַחְזוּר', english: 'Recycling' },
      { hebrew: 'מִשְׁקָע אֶקוֹלוֹגִי', english: 'Ecological footprint' },
      { hebrew: 'שִׁמּוּר טֶבַע', english: 'Nature conservation' },
      { hebrew: 'מַחְקָר גֵּנֵטִי', english: 'Genetic research' },
    ],
  },
  {
    level: 'Indigo',
    type: 6, // law & governance
    pairs: [
      { hebrew: 'חֻקָּה', english: 'Constitution' },
      { hebrew: 'הֲפָרַת חֹק', english: 'Violation of law' },
      { hebrew: 'זְכוּיוֹת אֶזְרָח', english: 'Civil rights' },
      { hebrew: 'רָשׁוּת שׁוֹפֶטֶת', english: 'Judiciary' },
      { hebrew: 'חֲסִינוּת', english: 'Immunity' },
      { hebrew: 'עֲתִירָה לְבַג״ץ', english: 'Petition to the High Court' },
      { hebrew: 'הַפְרָדַת רָשֻׁיּוֹת', english: 'Separation of powers' },
      { hebrew: 'תַּקָּנוֹן', english: 'Bylaws / Regulations' },
      { hebrew: 'הַלִּיךְ מִשְׁפָּטִי', english: 'Legal proceeding' },
      { hebrew: 'רֵפוֹרְמָה מִשְׁפָּטִית', english: 'Judicial reform' },
    ],
  },

  // ─── Freedom tier: Purple — single pack (advanced literary/nuanced) ───
  {
    level: 'Purple',
    type: null,
    pairs: [
      { hebrew: 'הִתְפַּכְּחוּת', english: 'Disillusionment' },
      { hebrew: 'סַרְקַזְם', english: 'Sarcasm' },
      { hebrew: 'רְמִיזָה', english: 'Allusion / Hint' },
      { hebrew: 'דּוּ־מַשְׁמָעוּת', english: 'Ambiguity' },
      { hebrew: 'אִירוֹנְיָה', english: 'Irony' },
      { hebrew: 'הַפְלָגָה לְשׁוֹנִית', english: 'Hyperbole' },
      { hebrew: 'נִימָה סַרְקַסְטִית', english: 'Sarcastic tone' },
      { hebrew: 'מְשַׂחֵק מִלִּים', english: 'Wordplay / Pun' },
      { hebrew: 'תַּת־טֶקְסְט', english: 'Subtext' },
      { hebrew: 'רֶטוֹרִיקָה', english: 'Rhetoric' },
    ],
  },
];
