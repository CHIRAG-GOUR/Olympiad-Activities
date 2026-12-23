import { Question } from "@/types/question";
import { Exam, ExamSection } from "@/types/exam";
import { Subject } from "@/types/subject";
import type { NsoActivity, OptId } from "@/components/activities/nso-play/types";

/**
 * SOF National Science Olympiad (NSO) · Class 2 — four papers from the school's NSO pack.
 *
 *   1. NSO Practice – Class 2: Plants (Exercise)            20 questions (Q16–20 Achievers)
 *   2. SOF NSO 2023 Questions – Class 2: Plants             10 questions
 *   3. NSO Practice – Class 2: Plants (Self Test 1 & 2)     10 questions
 *   4. SOF NSO Sample Paper 2025-26 – Class 2               10 questions (official key)
 *
 * Wording and options are the printed ones. Papers 1–3 came without a key; each answer below
 * was worked out from the question and checked against the Class 2 NSO plants chapter.
 * Paper 4's printed key (1A 2B 3C 4D 5B 6D 7B 8A 9B 10B) was checked and is right.
 *
 * Pictures printed as options are crops of the paper in /public/papers/nso2/.
 */

export const NSO_SUBJECT: Subject = {
  id: "sub_science",
  name: "Science (NSO)",
  code: "NSO",
  description: "SOF National Science Olympiad — science reasoning from Class 1 to Class 12.",
  color: "#15803D",
  iconName: "FlaskConical",
  gradeLevels: [2, 3, 5, 6, 7, 8, 9],
  questionCount: 0,
  examCount: 0,
  chapters: [
    {
      id: "ch_nso_plants",
      name: "Plants",
      topics: [
        { id: "t_nso_plant_types", name: "Types of plants" },
        { id: "t_nso_plant_parts", name: "Parts of a plant" },
        { id: "t_nso_plant_uses", name: "Uses of plants" },
      ],
    },
    {
      id: "ch_nso_animals_food",
      name: "Animals and food",
      topics: [
        { id: "t_nso_how_animals_eat", name: "How animals eat" },
        { id: "t_nso_food_chains", name: "Food chains and food webs" },
      ],
    },
    { id: "ch_nso_reasoning", name: "Logical Reasoning", topics: [{ id: "t_nso_lr", name: "Logical Reasoning" }] },
  ],
};

const CREATED = "2026-12-19T00:00:00Z";
/** Picture under /public/papers/: "x" is nso2/x, "nso3/x" names its own folder. */
export const pic = (f: string) => `/papers/${f.includes("/") ? f : `nso2/${f}`}.png`;
const picOption = (f: string, alt: string) =>
  `<img src="${pic(f)}" alt="${alt}" style="height:88px;width:auto;max-width:100%;object-fit:contain" />`;

export type Opt = string | { text: string; pic: string; alt: string };

export interface QDef {
  n: number;
  part: string;
  topic: string;
  text: string;
  options: [Opt, Opt, Opt, Opt];
  key: OptId;
  act: NsoActivity;
  marks?: number;
  media?: string;
  hint?: string;
}

export interface PaperDef {
  key: string;
  /** Class the paper is for; ids are prefixed nso<grade>_. Default 2. */
  grade?: number;
  examId: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  minutesPerQuestion: number;
  questions: QDef[];
  /** Id prefix and subject, for other olympiads built on the NSO engine. Default "nso" and NSO_SUBJECT. */
  prefix?: string;
  subject?: Subject;
}

export function build(p: PaperDef): { questions: Question[]; exam: Exam } {
  const grade = p.grade ?? 2;
  const pre = p.prefix ?? "nso", sub = p.subject ?? NSO_SUBJECT;
  const questions = p.questions.map((d): Question => {
    const nn = String(d.n).padStart(2, "0");
    return {
      id: `${pre}${grade}_${p.key}_q${nn}`,
      questionId: `${pre.toUpperCase()}${grade}-${p.key.toUpperCase()}-Q${nn}`,
      subjectId: sub.id,
      subjectName: sub.name,
      grade,
      section: pre !== "nso" ? d.part : d.part === "Logical Reasoning" ? "Logical Reasoning" : d.part.startsWith("Achievers") ? "Achievers Section" : "Science",
      chapter: d.part,
      topic: d.topic,
      difficulty: d.part.startsWith("Achievers") ? "HARD" : "EASY",
      questionType: "MULTIPLE_CHOICE",
      questionText: d.text,
      marks: d.marks ?? 1,
      negativeMarks: 0,
      version: 1,
      status: "Published",
      createdAt: CREATED,
      updatedAt: CREATED,
      ...(d.media ? { media: { type: "image" as const, url: pic(d.media) } } : {}),
      ...(d.hint ? { hints: [d.hint] } : {}),
      multipleChoiceConfig: {
        options: d.options.map((o, i) => {
          const id = "ABCD"[i];
          return typeof o === "string" ? { id, text: o } : { id, text: o.text, visualSvg: picOption(o.pic, o.alt) };
        }),
        correctOptionId: d.key,
        layout: "list",
      },
      customConfig: {
        paper: p.title,
        examId: p.examId,
        questionNumber: d.n,
        activityOnly: true,
        activityType: d.act.type,
        activity: d.act,
      },
    } as Question;
  });

  const parts: string[] = [];
  for (const d of p.questions) if (!parts.includes(d.part)) parts.push(d.part);
  const sections: ExamSection[] = parts.map((part, i) => {
    const qs = questions.filter((_, j) => p.questions[j].part === part);
    const m = qs[0]?.marks ?? 1;
    return {
      id: `sec_${pre}${grade}_${p.key}_${i + 1}`,
      title: part,
      description: `${qs.length} questions, ${m} ${m === 1 ? "mark" : "marks"} each`,
      questionIds: qs.map((q) => q.id),
    };
  });
  const ids = questions.map((q) => q.id);
  const total = questions.reduce((s, q) => s + q.marks, 0);

  const exam: Exam = {
    id: p.examId,
    code: p.code,
    title: p.title,
    subtitle: p.subtitle,
    description: p.description,
    subjectId: sub.id,
    subjectName: sub.name,
    grade,
    academicYear: "2025-26",
    durationMinutes: p.minutesPerQuestion * ids.length,
    totalMarks: total,
    passingMarks: Math.ceil(total * 0.4),
    totalQuestions: ids.length,
    rules: {
      allowBacktrack: true,
      shuffleQuestions: false,
      showTimer: true,
      autoSubmitOnTimeUp: true,
      passPercentage: 40,
      negativeMarkingEnabled: false,
      instructions: [
        "Only 4 hints can be used: 1-mark questions will only get 1/2 mark, and 3-mark questions cut 1 & half mark for taking a hint",
        `This paper has ${ids.length} questions. There is no negative marking.`,
        "Every question has an activity. Use it to try things out and work out the answer.",
        "Then choose your answer from the options below the activity. Only the option you choose is marked.",
        "Your work is saved as you go. You can move between questions using the question palette.",
      ],
    },
    status: "Published",
    createdAt: CREATED,
    updatedAt: CREATED,
    sections,
    questionIds: ids,
  };
  return { questions, exam };
}

export const TYPES = ["Herb", "Shrub", "Tree", "Climber", "Creeper", "Water plant"];
export const items = (words: string[]) => words.map((w, i) => ({ id: `o${i}`, label: w, opt: "ABCD"[i] as OptId }));
export const statements = (words: string[]) => words.map((w, i) => ({ id: "ABCD"[i], text: w, opt: "ABCD"[i] as OptId }));
export const picOpts = (key: string, alts: string[], texts?: string[]) =>
  alts.map((alt, i) => ({ text: texts?.[i] ?? "", pic: `${key}_${"abcd"[i]}`, alt })) as [Opt, Opt, Opt, Opt];
export const picItems = (key: string, alts: string[]) =>
  alts.map((alt, i) => ({ id: `o${i}`, label: alt, pic: `${key}_${"abcd"[i]}`, opt: "ABCD"[i] as OptId }));

/* ───────────────────────── 1 · Plants (Exercise) ───────────────────────── */

const EX = "Exercise";
const HOTS = "Achievers Section (HOTS)";

const exercise = build({
  key: "ex",
  examId: "nso-class2-plants-exercise",
  code: "NSO-G2-PLANTS-EX",
  title: "NSO Practice – Class 2: Plants (Exercise)",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 2 NSO practice on plants: types of plants, parts we eat, and what plants give us. 15 questions and 5 Achievers questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: EX, topic: "Parts of a tree",
      text: "Hard outer layer of the tree trunk is called",
      options: ["Bark", "Spine", "Branch", "Bud"], key: "A",
      act: { type: "trunk", title: "Look inside a tree trunk", task: "Saw through the trunk to see its layers, then put a word on the hard outer layer." },
      hint: "Feel the outside of a tree trunk. The rough, hard covering has its own name.",
    },
    {
      n: 2, part: EX, topic: "Types of plants",
      text: "Unscramble the given words to get the name of a climber plant.",
      options: ["IPUMKPN", "RPVIGAENE", "HASINPC", "OTCOTN"], key: "B",
      act: { type: "unscramble", category: "a climber plant", title: "Unscramble the plant names", task: "Tap the letters in order to spell each plant. Then choose the one that is a climber." },
      hint: "A climber has a weak stem and climbs up a support with the help of tendrils.",
    },
    {
      n: 3, part: EX, topic: "Types of plants",
      text: "Read the given statements and select the option that correctly identifies true (T) and false (F) ones.\n(i) Pea plant is a creeper.\n(ii) Shrubs have thin and soft stems.\n(iii) Most shrubs live for a few years.\n(iv) Trees like sheesham and pine give us wood.",
      options: ["(i) F, (ii) T, (iii) F, (iv) F", "(i) T, (ii) F, (iii) F, (iv) T", "(i) F, (ii) F, (iii) T, (iv) T", "(i) T, (ii) T, (iii) T, (iv) F"], key: "C",
      act: {
        type: "judge", title: "True or false?", task: "Mark each statement T or F.",
        labels: ["T", "F"],
        statements: [
          { id: "i", text: "(i) Pea plant is a creeper." },
          { id: "ii", text: "(ii) Shrubs have thin and soft stems." },
          { id: "iii", text: "(iii) Most shrubs live for a few years." },
          { id: "iv", text: "(iv) Trees like sheesham and pine give us wood." },
        ],
        rule: { type: "pattern", table: { A: "FTFF", B: "TFFT", C: "FFTT", D: "TTTF" } },
      },
      hint: "A creeper grows along the ground; a climber climbs up. Think about how hard a shrub's stem is.",
    },
    {
      n: 4, part: EX, topic: "Uses of plants",
      text: "Which of the following is NOT a spice?",
      options: ["Cinnamon", "Almond", "Coriander", "Cumin"], key: "B",
      act: { type: "sort", title: "Spice or not?", task: "Put each one in the right box.", bins: ["Spice", "Not a spice"], items: items(["Cinnamon", "Almond", "Coriander", "Cumin"]), rule: { type: "inBin", bin: 1 } },
      hint: "Spices are added to food in small amounts to give it taste and smell.",
    },
    {
      n: 5, part: EX, topic: "Types of plants",
      text: "Select the odd one out on the basis of the type of stem.",
      options: ["Coriander", "Rice", "Spinach", "Cotton"], key: "D",
      act: { type: "sort", title: "Sort by stem", task: "Put each plant under the kind of stem it has.", bins: ["Soft, green stem", "Hard, woody stem"], items: items(["Coriander", "Rice", "Spinach", "Cotton"]), rule: { type: "odd" } },
      hint: "Herbs have soft green stems. Shrubs have hard, woody stems.",
    },
    {
      n: 6, part: EX, topic: "Types of plants",
      text: "_______ plant is a herb.",
      options: ["Hibiscus", "Banana", "Mango", "Tea"], key: "B",
      act: { type: "sort", title: "Herb, shrub or tree?", task: "Put each plant in its group.", bins: ["Herb", "Shrub", "Tree"], items: items(["Hibiscus", "Banana", "Mango", "Tea"]), rule: { type: "inBin", bin: 0 } },
      hint: "A herb has a soft stem that is not woody, even when the plant is big.",
    },
    {
      n: 7, part: EX, topic: "Types of plants",
      text: "Select the option in which odd member is encircled INCORRECTLY.",
      options: ["Rose, (Mint), Hibiscus", "Neem, Mango, (Grapevine)", "(Watermelon), Grapevine, Money plant", "Coriander, (Spinach), Tulsi"], key: "D",
      act: {
        type: "circle", title: "Find the odd one in each group", task: "Circle the odd one yourself in every group. The paper's circle is shown in black.",
        groups: [
          { id: "A", opt: "A", label: "(A)", words: ["Rose", "Mint", "Hibiscus"], printed: 1 },
          { id: "B", opt: "B", label: "(B)", words: ["Neem", "Mango", "Grapevine"], printed: 2 },
          { id: "C", opt: "C", label: "(C)", words: ["Watermelon", "Grapevine", "Money plant"], printed: 0 },
          { id: "D", opt: "D", label: "(D)", words: ["Coriander", "Spinach", "Tulsi"], printed: 1 },
        ],
        rule: { type: "differs" },
      },
      hint: "In each group, decide if each plant is a herb, shrub, tree, climber or creeper.",
    },
    {
      n: 8, part: EX, topic: "Uses of plants",
      text: "Select the INCORRECT statement about plants.",
      options: ["Plants give shelter to many animals.", "Flowers and leaves of plants are used for decorating our homes.", "Plants totally depend on animals for food.", "Plants decay and mix with the soil to make it fertile."], key: "C",
      act: { type: "judge", title: "Check each statement", task: "Mark each statement correct or incorrect.", labels: ["Correct", "Incorrect"], statements: statements(["Plants give shelter to many animals.", "Flowers and leaves of plants are used for decorating our homes.", "Plants totally depend on animals for food.", "Plants decay and mix with the soil to make it fertile."]), rule: { type: "pickFalse" } },
      hint: "Think about how green plants get their food.",
    },
    {
      n: 9, part: EX, topic: "Uses of plants",
      text: "Given below is the list of a few items. How many of these can be obtained from plants?\nCheese, Oil, Medicines, Timber, Butter, Rubber, Perfume, Gum, Honey, Ghee",
      options: ["5", "7", "6", "9"], key: "C",
      act: {
        type: "sort", title: "Where does it come from?", task: "Put each item in a box, then count the plant box.",
        bins: ["From plants", "From animals"],
        items: ["Cheese", "Oil", "Medicines", "Timber", "Butter", "Rubber", "Perfume", "Gum", "Honey", "Ghee"].map((w, i) => ({ id: `w${i}`, label: w })),
        rule: { type: "count", bin: 0 },
      },
      hint: "Cheese, butter and ghee are made from milk.",
    },
    {
      n: 10, part: EX, topic: "Types of plants",
      text: "Select the pair that is similar to the one given in the box based on their plant type.",
      media: "ex10_fig",
      options: ["Coriander : Watermelon", "Tulsi : Pea", "Rose : Bottle gourd", "Lotus : Grapevine"], key: "A",
      act: {
        type: "slots", variant: "pairs", title: "Name the plant types", task: "Put a plant type on each plant: first the pair in the box, then each option's pair.",
        slots: [
          { id: "g1", row: "given", label: "Left plant", pic: "ex10_fig" }, { id: "g2", row: "given", label: "Right plant" },
          { id: "A1", row: "A", label: "Coriander" }, { id: "A2", row: "A", label: "Watermelon" },
          { id: "B1", row: "B", label: "Tulsi" }, { id: "B2", row: "B", label: "Pea" },
          { id: "C1", row: "C", label: "Rose" }, { id: "C2", row: "C", label: "Bottle gourd" },
          { id: "D1", row: "D", label: "Lotus" }, { id: "D2", row: "D", label: "Grapevine" },
        ],
        tiles: TYPES.map((t) => ({ id: t, label: t })), reuse: true,
        rule: { type: "sameAsGiven", given: "given" },
      },
      hint: "First name the two plants in the box: the grass-like plant, and the plant with a big fruit lying on the ground.",
    },
    {
      n: 11, part: EX, topic: "Parts we eat",
      text: "We eat (i) of a potato plant whereas we eat (ii) of a carrot plant.",
      options: ["(i) Stem, (ii) Flower", "(i) Root, (ii) Stem", "(i) Stem, (ii) Root", "(i) Root, (ii) Fruit"], key: "C",
      act: {
        type: "slots", variant: "sentence", title: "Fill the blanks", task: "Drop a plant part into each blank.",
        text: "We eat {i} of a potato plant whereas we eat {ii} of a carrot plant.",
        slots: [{ id: "i", label: "(i)" }, { id: "ii", label: "(ii)" }],
        tiles: ["Stem", "Root", "Flower", "Fruit"].map((t) => ({ id: t, label: t })), reuse: true,
        rule: { type: "values", table: { A: "Stem|Flower", B: "Root|Stem", C: "Stem|Root", D: "Root|Fruit" } },
      },
      hint: "A potato has 'eyes' that grow into new shoots. A carrot grows straight down into the soil.",
    },
    {
      n: 12, part: EX, topic: "Types of plants",
      text: "_______ is an example of shrub.",
      options: ["Coriander", "Tulsi", "Mustard", "Palm"], key: "B",
      act: { type: "sort", title: "Herb, shrub or tree?", task: "Put each plant in its group.", bins: ["Herb", "Shrub", "Tree"], items: items(["Coriander", "Tulsi", "Mustard", "Palm"]), rule: { type: "inBin", bin: 1 } },
      hint: "A shrub is taller than a herb, has many branches near the ground and a hard stem.",
    },
    {
      n: 13, part: EX, topic: "Uses of plants",
      text: "Clothes are made up of fibres. We get fibres like _________ and _________ from plants.",
      options: ["Jute and cotton", "Silk and jute", "Coir and wool", "Wool and cotton"], key: "A",
      act: {
        type: "sort", title: "Where does each fibre come from?", task: "Put each fibre in a box.",
        bins: ["From plants", "From animals"],
        items: ["Jute", "Cotton", "Silk", "Coir", "Wool"].map((w) => ({ id: w, label: w })),
        rule: { type: "pairIn", bin: 0, table: { A: "Jute|Cotton", B: "Silk|Jute", C: "Coir|Wool", D: "Wool|Cotton" } },
      },
      hint: "Wool comes from sheep. Silk comes from the silkworm.",
    },
    {
      n: 14, part: EX, topic: "Parts we eat",
      text: "Select the INCORRECT pair.",
      options: ["Root - Garlic", "Stem - Ginger", "Fruit - Lady's finger", "Leaf - Cabbage"], key: "A",
      act: { type: "judge", title: "Check each pair", task: "Mark each pair correct or incorrect.", labels: ["Correct pair", "Incorrect pair"], statements: statements(["Root - Garlic", "Stem - Ginger", "Fruit - Lady's finger", "Leaf - Cabbage"]), rule: { type: "pickFalse" } },
      hint: "For each food, ask which part of the plant it is.",
    },
    {
      n: 15, part: EX, topic: "Uses of plants",
      text: "Select the INCORRECT statements.\n(i) We make sugar from the juice of sugarcane stem.\n(ii) Plants of pulses, like rice, jowar and bajra are herbs.\n(iii) Leaves of the coffee plant are dried and crushed to make coffee powder.\n(iv) We use bark of cinnamon plant and bud of clove plant as spices in food.",
      options: ["(i) and (ii) only", "(ii) and (iii) only", "(i), (ii) and (iv) only", "(ii), (iii) and (iv) only"], key: "B",
      act: {
        type: "judge", title: "Check each statement", task: "Mark each statement correct or incorrect.", labels: ["Correct", "Incorrect"],
        statements: [
          { id: "i", text: "(i) We make sugar from the juice of sugarcane stem." },
          { id: "ii", text: "(ii) Plants of pulses, like rice, jowar and bajra are herbs." },
          { id: "iii", text: "(iii) Leaves of the coffee plant are dried and crushed to make coffee powder." },
          { id: "iv", text: "(iv) We use bark of cinnamon plant and bud of clove plant as spices in food." },
        ],
        rule: { type: "falseSet", table: { A: "i,ii", B: "ii,iii", C: "i,ii,iv", D: "ii,iii,iv" } },
      },
      hint: "Rice, jowar and bajra are cereals. Which part of the coffee plant is roasted?",
    },
    {
      n: 16, part: HOTS, topic: "Parts we eat",
      text: "Match column I with column II and select the correct option.\nColumn I: P. Brinjal   Q. Rajma   R. Maize   S. Potato   T. Broccoli\nColumn II: (i) Flower   (ii) Stem   (iii) Fruit   (iv) Cereal   (v) Pulses",
      options: ["P-(i), Q-(iv), R-(v), S-(ii), T-(iii)", "P-(iii), Q-(iv), R-(v), S-(ii), T-(i)", "P-(iii), Q-(v), R-(iv), S-(ii), T-(i)", "P-(i), Q-(ii), R-(iii), S-(iv), T-(v)"], key: "C",
      act: {
        type: "slots", variant: "match", title: "Match the columns", task: "Drop one card from column II next to each food in column I.",
        slots: [{ id: "P", label: "P. Brinjal" }, { id: "Q", label: "Q. Rajma" }, { id: "R", label: "R. Maize" }, { id: "S", label: "S. Potato" }, { id: "T", label: "T. Broccoli" }],
        tiles: [{ id: "i", label: "(i) Flower" }, { id: "ii", label: "(ii) Stem" }, { id: "iii", label: "(iii) Fruit" }, { id: "iv", label: "(iv) Cereal" }, { id: "v", label: "(v) Pulses" }],
        rule: { type: "values", table: { A: "i|iv|v|ii|iii", B: "iii|iv|v|ii|i", C: "iii|v|iv|ii|i", D: "i|ii|iii|iv|v" } },
      },
      hint: "Rajma is a kind of bean. Maize is a grain like wheat.",
    },
    {
      n: 17, part: HOTS, topic: "Types of plants",
      text: "Identify the odd one in each group and select the correct option.\nGroup I : Grapevine, Money plant, Pumpkin\nGroup II : Rose, Grass, Mint\nGroup III : Neem, Banana, Mango",
      options: ["Grapevine, Grass, Banana", "Pumpkin, Grass, Mango", "Grapevine, Mint, Neem", "Pumpkin, Rose, Banana"], key: "D",
      act: {
        type: "circle", title: "Circle the odd one", task: "Circle the odd one in each group.",
        groups: [
          { id: "I", label: "Group I", words: ["Grapevine", "Money plant", "Pumpkin"] },
          { id: "II", label: "Group II", words: ["Rose", "Grass", "Mint"] },
          { id: "III", label: "Group III", words: ["Neem", "Banana", "Mango"] },
        ],
        rule: { type: "set", table: { A: "Grapevine|Grass|Banana", B: "Pumpkin|Grass|Mango", C: "Grapevine|Mint|Neem", D: "Pumpkin|Rose|Banana" } },
      },
      hint: "Group I: which one creeps on the ground? Group II: which one has a woody stem?",
    },
    {
      n: 18, part: HOTS, topic: "Parts of a plant",
      text: "Refer to the given figure of a plant and select the INCORRECT statement regarding P, Q, R and S.",
      options: ["Part P absorbs water from the soil.", "Part Q carries food and water to all plant parts.", "Part R fixes the plant to the ground.", "Part S prepares food for the plant."], key: "A",
      act: { type: "plantParts", title: "Name the parts, then check", task: "Put a name on P, Q, R and S. Then mark the statement that is wrong." },
      hint: "Name each lettered part first: which part is under the soil, which is green and flat?",
    },
    {
      n: 19, part: HOTS, topic: "Types of plants",
      text: "Refer to the given flow chart. Identify P, Q and R and select the correct option regarding them.\nPlant with strong and woody stem? Yes → P. No ↓\nPlant grows along the ground? Yes → Q. No → R",
      options: ["P could be mango plant while Q could be Bougainvillea.", "Q could be watermelon plant while R could be banyan plant.", "R could be banana plant while P could be gulmohar plant.", "None of these"], key: "C",
      act: {
        type: "flow", title: "Run each plant through the chart", task: "Answer Yes or No for a plant and watch where it lands.",
        steps: [{ q: "Plant with strong and woody stem?", yes: "P" }, { q: "Plant grows along the ground?", yes: "Q" }], last: "R",
        plants: ["Mango", "Bougainvillea", "Watermelon", "Banyan", "Banana", "Gulmohar"],
        claims: { A: "Mango=P|Bougainvillea=Q", B: "Watermelon=Q|Banyan=R", C: "Banana=R|Gulmohar=P" }, none: "D",
      },
      hint: "Take one plant at a time and answer the first box before the second.",
    },
    {
      n: 20, part: HOTS, topic: "Uses of plants",
      text: "Refer to the given word chop table. Make combinations of boxes to answer the following questions and select the correct option.\n(a) Name the plant whose product is used both as a spice and as a medicine.\n(b) Name the plant that gives us fibre which is used to make clothes.",
      options: ["(a) 12, 2   (b) 11, 8", "(a) 6, 13   (b) 15, 8", "(a) 5, 10, 7   (b) 1, 4", "(a) 5, 10   (b) 14, 11"], key: "C",
      act: {
        type: "chop", mode: "build", title: "Build the names from boxes", task: "Pick (a) or (b), then tap boxes in order to spell the plant.",
        boxes: ["COT", "AR", "NIP", "TON", "TUR", "ONI", "RIC", "TE", "ROO", "ME", "NUT", "SUG", "ON", "WAL", "TU", "SE"],
        asks: [{ id: "a", label: "(a) Spice and medicine" }, { id: "b", label: "(b) Fibre for clothes" }],
        table: { A: "12,2|11,8", B: "6,13|15,8", C: "5,10,7|1,4", D: "5,10|14,11" },
      },
      hint: "Try joining two or three boxes until a plant's name appears.",
    },
  ],
});

/* ───────────────────────── 2 · SOF NSO 2023 Questions ───────────────────────── */

const Y23 = "SOF NSO 2023 Questions";

const y2023 = build({
  key: "y23",
  examId: "nso-class2-2023-plants",
  code: "NSO-G2-2023",
  title: "SOF NSO 2023 Questions – Class 2: Plants",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Ten plant questions from the 2023 SOF NSO paper for Class 2.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: Y23, topic: "Parts we eat",
      text: "Refer to the given classification chart and select the option that correctly identifies P and Q.",
      options: ["P: Potato, Q: Apple", "P: Turnip, Q: Broccoli", "P: Tomato, Q: Cardamom", "P: Cherry, Q: Ginger"], key: "B",
      act: {
        type: "slots", variant: "chart", title: "Complete the chart", task: "Drop a plant into P and into Q.",
        text: "Parts of a plant that we eat",
        slots: [{ id: "P", label: "Root" }, { id: "Q", label: "Flower" }],
        tiles: ["Potato", "Turnip", "Tomato", "Cherry", "Apple", "Broccoli", "Cardamom", "Ginger"].map((t) => ({ id: t, label: t })),
        rule: { type: "values", table: { A: "Potato|Apple", B: "Turnip|Broccoli", C: "Tomato|Cardamom", D: "Cherry|Ginger" } },
      },
      hint: "A potato is a stem that grows under the soil, not a root.",
    },
    {
      n: 2, part: Y23, topic: "Uses of plants",
      text: "Select the correct statement out of the following.",
      options: ["Coffee is obtained from the seeds of a plant.", "Sugar is made from stem juice of a grass.", "Henna is obtained from the leaves of a shrub.", "All of these"], key: "D",
      act: { type: "judge", title: "Check each statement", task: "Mark each statement correct or incorrect.", labels: ["Correct", "Incorrect"], statements: statements(["Coffee is obtained from the seeds of a plant.", "Sugar is made from stem juice of a grass.", "Henna is obtained from the leaves of a shrub."]), rule: { type: "pickTrue", all: "D" } },
      hint: "Sugarcane belongs to the grass family.",
    },
    {
      n: 3, part: Y23, topic: "Uses of plants",
      text: "Which of the following are pulses?",
      options: picOpts("y23q3", ["Kidney beans", "Rice", "Black pepper", "Pistachio"], ["Kidney beans", "Rice", "Black pepper", "Pistachio"]), key: "A",
      act: { type: "sort", title: "Pulse or not?", task: "Put each one in a box.", bins: ["Pulse", "Not a pulse"], items: picItems("y23q3", ["Kidney beans", "Rice", "Black pepper", "Pistachio"]), rule: { type: "inBin", bin: 0 } },
      hint: "Pulses are seeds that grow in pods, like dal.",
    },
    {
      n: 4, part: Y23, topic: "Types of plants",
      text: "\"I grow along the ground and I have many seeds.\" Who am I?",
      options: ["Bitter gourd", "Watermelon", "Pomegranate", "Grapes"], key: "B",
      act: { type: "clues", title: "Check the clues", task: "Tick every clue that fits each plant.", quote: "I grow along the ground and I have many seeds.", clues: ["Grows along the ground", "Has many seeds"], rows: [{ opt: "A", label: "Bitter gourd" }, { opt: "B", label: "Watermelon" }, { opt: "C", label: "Pomegranate" }, { opt: "D", label: "Grapes" }] },
      hint: "A plant that grows along the ground is a creeper.",
    },
    {
      n: 5, part: Y23, topic: "Uses of plants",
      text: "Saloni describes a plant that she has seen in a field. Identify the plant.\n\"It is a small bushy plant with hard stem and branches. We get soft fibre from it, which is used for stuffing pillows.\"",
      options: ["Jute plant", "Cotton plant", "Coconut plant", "Money plant"], key: "B",
      act: { type: "clues", title: "Check Saloni's clues", task: "Tick every clue that fits each plant.", quote: "It is a small bushy plant with hard stem and branches. We get soft fibre from it, which is used for stuffing pillows.", clues: ["Small bushy plant", "Hard stem and branches", "Soft fibre for pillows"], rows: [{ opt: "A", label: "Jute plant" }, { opt: "B", label: "Cotton plant" }, { opt: "C", label: "Coconut plant" }, { opt: "D", label: "Money plant" }] },
      hint: "Which plant's fibre is soft and fluffy?",
    },
    {
      n: 6, part: Y23, topic: "Parts we eat",
      text: "Study the given relationship.\nChilli powder : _______ :: Sugar : Stem\nWhich of the following can be placed in the given blank?",
      options: ["Root", "Flower", "Leaf", "Fruit"], key: "D",
      act: { type: "partPick", title: "Where does it come from?", task: "Sugar comes from the stem of sugarcane. Tap the part of the chilli plant that chilli powder is made from.", product: "Chilli powder", example: { product: "Sugar", part: "Stem" } },
      hint: "Chilli powder is made by drying and grinding red chillies.",
    },
    {
      n: 7, part: Y23, topic: "Uses of plants",
      text: "Study the given word grid and answer the following questions.\n(a) How many names of plants that give cooking oil are hidden in the word grid?\n(b) How many names of plants that give us timber are hidden in the word grid?",
      options: ["(a) 4   (b) 3", "(a) 2   (b) 2", "(a) 1   (b) 3", "(a) 3   (b) 3"], key: "B",
      act: {
        type: "grid", mode: "tag", title: "Find the plants in the grid", task: "Words run across → and down ↓. Tap the first and last letter of a word, then say what it gives.",
        rows: ["FTSJVA", "BECLZP", "AACCMY", "KKOBUF", "QOCRSG", "XUODTD", "EWNSAL", "HEUIRM", "NTTGDH"],
        tags: ["Cooking oil", "Timber"],
        table: { A: "4|3", B: "2|2", C: "1|3", D: "3|3" },
      },
      hint: "Read each column from top to bottom too.",
    },
    {
      n: 8, part: Y23, topic: "Parts we eat",
      text: "Muskmelon is an edible _______ while turnip is an edible _______.",
      options: ["Vegetable, Fruit", "Stem, Root", "Root, Stem", "Fruit, Root"], key: "D",
      act: {
        type: "slots", variant: "sentence", title: "Fill the blanks", task: "Drop a word into each blank.",
        text: "Muskmelon is an edible {m} while turnip is an edible {t}.",
        slots: [{ id: "m", label: "1" }, { id: "t", label: "2" }],
        tiles: ["Vegetable", "Fruit", "Stem", "Root"].map((t) => ({ id: t, label: t })), reuse: true,
        rule: { type: "values", table: { A: "Vegetable|Fruit", B: "Stem|Root", C: "Root|Stem", D: "Fruit|Root" } },
      },
      hint: "A turnip grows down into the soil like a carrot.",
    },
    {
      n: 9, part: Y23, topic: "Seeds",
      text: "Select the odd one out on the basis of number of seeds present in them.",
      options: picOpts("y23q9", ["Orange", "Pear", "Watermelon", "Apple"]), key: "C",
      act: {
        type: "sort", title: "Cut each fruit open", task: "Tap a fruit to cut it, count its seeds, then put it in a box.",
        bins: ["Few seeds", "Many seeds"], items: picItems("y23q9", ["Orange", "Pear", "Watermelon", "Apple"]), rule: { type: "odd" },
        seeds: { o0: 7, o1: 6, o2: 34, o3: 5 },
      },
      hint: "Cut each fruit and count the seeds inside.",
    },
    {
      n: 10, part: Y23, topic: "Uses of plants",
      text: "Select the INCORRECT match.",
      options: ["Bamboo plant — Paper", "Mustard plant — Oil", "Acacia tree — Gum", "None of these"], key: "D",
      act: { type: "judge", title: "Check each match", task: "Mark each match correct or incorrect.", labels: ["Correct", "Incorrect"], statements: statements(["Bamboo plant — Paper", "Mustard plant — Oil", "Acacia tree — Gum"]), rule: { type: "pickFalse", none: "D" } },
      hint: "Paper is made from wood and bamboo pulp.",
    },
  ],
});

/* ───────────────────────── 3 · Self Test 1 & 2 ───────────────────────── */

const ST1 = "Self Test – 1";
const ST2 = "Self Test – 2";

const selfTest = build({
  key: "st",
  examId: "nso-class2-plants-selftest",
  code: "NSO-G2-PLANTS-ST",
  title: "NSO Practice – Class 2: Plants (Self Test 1 & 2)",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Two short self tests on plants and their parts for Class 2, five questions each.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: ST1, topic: "Living things",
      text: "Which of the following is NOT a plant?",
      options: picOpts("st1q1", ["Picture A", "Picture B", "Picture C", "Picture D"]), key: "B",
      act: { type: "sort", title: "Plant or not?", task: "Put each picture in a box.", bins: ["Plant", "Not a plant"], items: picItems("st1q1", ["Picture A", "Picture B", "Picture C", "Picture D"]), rule: { type: "inBin", bin: 1 } },
      hint: "Plants have green leaves and make their own food.",
    },
    {
      n: 2, part: ST1, topic: "Types of plants",
      text: "Which of the following statements is true for shrubs?",
      options: ["Shrubs are taller than herbs and trees.", "Shrubs are shorter than herbs and trees.", "Shrubs are taller than herbs, but shorter than trees.", "Shrubs are shorter than herbs, but taller than trees."], key: "C",
      act: {
        type: "slots", variant: "steps", title: "Line them up by height", task: "Put herb, shrub and tree on the steps from shortest to tallest.",
        slots: [{ id: "s", label: "Shortest" }, { id: "m", label: "Middle" }, { id: "t", label: "Tallest" }],
        tiles: ["Herb", "Shrub", "Tree"].map((t) => ({ id: t, label: t })),
        rule: { type: "lookup", table: { "Herb|Shrub|Tree": "C", "Shrub|Herb|Tree": "B", "Shrub|Tree|Herb": "B", "Herb|Tree|Shrub": "A", "Tree|Herb|Shrub": "A", "Tree|Shrub|Herb": "D" } },
      },
      hint: "Think of a coriander plant, a rose bush and a mango tree.",
    },
    {
      n: 3, part: ST1, topic: "Types of plants",
      text: "Which of the following is NOT a correct pair?",
      options: ["Herb – Soft stem", "Tree – Weak stem", "Shrub – Woody stem", "Climber – Weak stem"], key: "B",
      act: { type: "judge", title: "Check each pair", task: "Mark each pair correct or not correct.", labels: ["Correct", "Not correct"], statements: statements(["Herb – Soft stem", "Tree – Weak stem", "Shrub – Woody stem", "Climber – Weak stem"]), rule: { type: "pickFalse" } },
      hint: "Which plants can stand tall on their own?",
    },
    {
      n: 4, part: ST1, topic: "Types of plants",
      text: "Pranav visited a grapevine farm and saw the plants growing with the help of sticks. What could be the reason for this?",
      media: "st1q4_fig",
      options: ["Grapevines are herbs and their weak stems need support of a stick.", "Sticks enhance the beauty of grapevines.", "Grapevines are climbers and their weak stems need the support of a stick.", "Grapevines are shrubs and their weak stems need the support of a stick."], key: "C",
      act: { type: "judge", title: "Check each reason", task: "Mark each reason right or wrong.", labels: ["Right", "Wrong"], statements: statements(["Grapevines are herbs and their weak stems need support of a stick.", "Sticks enhance the beauty of grapevines.", "Grapevines are climbers and their weak stems need the support of a stick.", "Grapevines are shrubs and their weak stems need the support of a stick."]), rule: { type: "pickTrue" } },
      hint: "Look at how the grapevine holds on to the sticks in the picture.",
    },
    {
      n: 5, part: ST1, topic: "Types of plants",
      text: "Which of the following plants is NOT a herb?",
      options: picOpts("st1q5", ["Picture A", "Picture B", "Picture C", "Picture D"]), key: "D",
      act: { type: "sort", title: "Herb or not?", task: "Put each picture in a box.", bins: ["Herb", "Not a herb"], items: picItems("st1q5", ["Picture A", "Picture B", "Picture C", "Picture D"]), rule: { type: "inBin", bin: 1 } },
      hint: "Herbs are small plants with soft, green stems.",
    },
    {
      n: 6, part: ST2, topic: "Parts of a plant",
      text: "Select the INCORRECT match.",
      options: ["Root – Absorbs water and minerals from soil", "Stem – Fixes the plant to the soil", "Leaf – Prepares food for the plant", "Flower – Produces seeds in most of the plants"], key: "B",
      act: { type: "judge", title: "Check each match", task: "Mark each match correct or incorrect.", labels: ["Correct", "Incorrect"], statements: statements(["Root – Absorbs water and minerals from soil", "Stem – Fixes the plant to the soil", "Leaf – Prepares food for the plant", "Flower – Produces seeds in most of the plants"]), rule: { type: "pickFalse" } },
      hint: "Which part holds the plant tightly in the soil?",
    },
    {
      n: 7, part: ST2, topic: "Parts we eat",
      text: "Root of which of the following plants is eaten by us?",
      options: picOpts("st2q2", ["Picture A", "Picture B", "Picture C", "Picture D"]), key: "C",
      act: { type: "sort", title: "Root or not?", task: "Put each picture in a box.", bins: ["Root", "Not a root"], items: picItems("st2q2", ["Picture A", "Picture B", "Picture C", "Picture D"]), rule: { type: "inBin", bin: 0 } },
      hint: "A root grows down into the soil and gets thinner at the end.",
    },
    {
      n: 8, part: ST2, topic: "Uses of plants",
      text: "Which of the following is NOT a plant product?",
      options: picOpts("st2q3", ["Picture A", "Picture B", "Picture C", "Picture D"]), key: "D",
      act: { type: "sort", title: "From a plant or not?", task: "Put each picture in a box.", bins: ["Plant product", "Not a plant product"], items: picItems("st2q3", ["Picture A", "Picture B", "Picture C", "Picture D"]), rule: { type: "inBin", bin: 1 } },
      hint: "Ghee is made from milk.",
    },
    {
      n: 9, part: ST2, topic: "Uses of plants",
      text: "When Raju complained of toothache, his grandmother applied the oil of the spice shown in the picture on the affected area. Which spice is this?",
      media: "st2q4_fig",
      options: ["Clove", "Turmeric", "Chilli", "Cardamon"], key: "A",
      act: { type: "clues", title: "Check the clues", task: "Tick every clue that fits each spice.", clues: ["Looks like the spice in the picture", "Its oil is put on an aching tooth"], rows: [{ opt: "A", label: "Clove" }, { opt: "B", label: "Turmeric" }, { opt: "C", label: "Chilli" }, { opt: "D", label: "Cardamon" }] },
      hint: "This spice is a small dried flower bud with a round head.",
    },
    {
      n: 10, part: ST2, topic: "Uses of plants",
      text: "Identify the plant shown in the figure and fill in the blank in the given statement.\nThe plant gives us _________ that is used to make clothes.",
      media: "st2q5_fig",
      options: ["Jute", "Cotton", "Wool", "Linen"], key: "B",
      act: { type: "clues", title: "Check the clues", task: "Tick every clue that fits each fibre.", clues: ["Comes from the plant in the figure", "Used to make clothes"], rows: [{ opt: "A", label: "Jute" }, { opt: "B", label: "Cotton" }, { opt: "C", label: "Wool" }, { opt: "D", label: "Linen" }] },
      hint: "Look at the white, fluffy balls on the plant.",
    },
  ],
});

/* ───────────────────────── 4 · Sample Paper 2025-26 ───────────────────────── */

const sample = build({
  key: "sp",
  examId: "nso-class2-sample-2025-26",
  code: "NSO-G2-SP-2526",
  title: "SOF NSO Sample Paper 2025-26 – Class 2",
  subtitle: "National Science Olympiad • Sample Paper",
  description: "The SOF NSO 2025-26 sample paper for Class 2: Logical Reasoning, Science and the Achievers Section.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: "Logical Reasoning", topic: "Calendar",
      text: "If the day before yesterday was Sunday, then tomorrow will be __________.",
      options: ["Wednesday", "Tuesday", "Friday", "Thursday"], key: "A",
      act: { type: "days", title: "Walk the week", task: "Mark the day before yesterday as Sunday, then step to tomorrow." },
      hint: "Day before yesterday → yesterday → today → tomorrow: that is three steps.",
    },
    {
      n: 2, part: "Logical Reasoning", topic: "Ranking",
      text: "Anu, Tina, John and Ravi are standing in a queue in an assembly hall. Use the given clues to find out who is standing at the front of the queue.\n• Ravi is standing just behind Tina.\n• Tina is standing just behind Anu.\n• John is standing last.",
      options: ["Tina", "Anu", "John", "Ravi"], key: "B",
      act: { type: "queue", title: "Make the queue", task: "Put the four children in the queue so every clue is true." },
      hint: "Start with the child who is last.",
    },
    {
      n: 3, part: "Logical Reasoning", topic: "Counting figures",
      text: "The number of squares in the given figure is ___________.",
      options: ["9", "5", "8", "7"], key: "C",
      act: { type: "squares", title: "Count the squares", task: "Tap every square in the figure. Each one you tap is counted." },
      hint: "A square has four equal sides. Check the small blocks on top too.",
    },
    {
      n: 4, part: "Science", topic: "Uses of plants",
      text: "Select the INCORRECT statement.",
      options: ["Plants provide food and shelter to various animals.", "Plants provide us dyes like indigo.", "Plants keep the air cool and fresh.", "None of these"], key: "D",
      act: { type: "judge", title: "Check each statement", task: "Mark each statement correct or incorrect.", labels: ["Correct", "Incorrect"], statements: statements(["Plants provide food and shelter to various animals.", "Plants provide us dyes like indigo.", "Plants keep the air cool and fresh."]), rule: { type: "pickFalse", none: "D" } },
      hint: "Read each one slowly and ask: is this true about plants?",
    },
    {
      n: 5, part: "Science", topic: "Animals",
      text: "Which of the following animals is killed for its horns?",
      options: ["Elephant", "Rhinoceros", "Snake", "Crocodile"], key: "B",
      act: { type: "sort", title: "Horns or not?", task: "Put each animal in a box.", bins: ["Has horns", "No horns"], items: items(["Elephant", "Rhinoceros", "Snake", "Crocodile"]), rule: { type: "inBin", bin: 0 } },
      hint: "An elephant has tusks, which are teeth, not horns.",
    },
    {
      n: 6, part: "Science", topic: "Air",
      text: "Which of the following does NOT require moving air?",
      options: [{ text: "", pic: "sp6_a", alt: "A child flying a kite" }, { text: "", pic: "sp6_b", alt: "A sailing boat" }, { text: "", pic: "sp6_c", alt: "A windmill" }, "None of these"], key: "D",
      act: { type: "wind", title: "Switch the wind on and off", task: "Blow the wind and watch each one. Then sort them." },
      hint: "Watch what happens to each one when the air stops moving.",
    },
    {
      n: 7, part: "Science", topic: "Safety rules",
      text: "The road sign given in the picture shows ___________.",
      options: ["Men at work", "Steep descent ahead", "School ahead", "Slippery road ahead"], key: "B",
      act: { type: "sign", title: "Read the road sign", task: "Tilt the road and move the car until it looks like the sign." },
      hint: "Look at which way the road slopes and which way the car points.",
    },
    {
      n: 8, part: "Science", topic: "Air, water and rocks",
      text: "Unscramble the given letters and select the option that gives the name of a gemstone.",
      options: ["DLAEERM", "AIRGTHPE", "CISLAI", "HKACL"], key: "A",
      act: { type: "unscramble", category: "a gemstone", title: "Unscramble the words", task: "Tap the letters in order to spell each word. Then choose the gemstone." },
      hint: "A gemstone is a precious stone used in jewellery.",
    },
    {
      n: 9, part: "Achievers Section", topic: "Uses of plants", marks: 2,
      text: "Refer to the given word-chop table and select the correct option regarding it.",
      options: ["A dye obtained from leaf of a plant — 3, 9", "A spice that is used to enhance flavour of food — 2, 8, 12", "A timber producing tree — 5, 10", "A plant whose milky sap is used for making tyres — 6, 11"], key: "B",
      act: {
        type: "chop", mode: "verify", title: "Join the boxes and check", task: "Join each row's boxes to read the word, then say if it fits.",
        boxes: ["DEO", "CAR", "BAM", "RI", "TU", "HE", "CL", "DA", "BOO", "LSI", "NNA", "MOM", "DAR", "OVE", "CE", "OAT"],
        rows: [
          { opt: "A", label: "A dye obtained from leaf of a plant", boxes: "3,9" },
          { opt: "B", label: "A spice that is used to enhance flavour of food", boxes: "2,8,12" },
          { opt: "C", label: "A timber producing tree", boxes: "5,10" },
          { opt: "D", label: "A plant whose milky sap is used for making tyres", boxes: "6,11" },
        ],
      },
      hint: "Join the boxes in the order given and read the word out loud.",
    },
    {
      n: 10, part: "Achievers Section", topic: "Earth and universe", marks: 2,
      text: "Which of the following CANNOT be found in the given word grid?",
      options: ["Movement of Earth that causes day and night", "A landform that is also known as tableland", "A waterbody that contains salty water", "A fixed path on which a planet moves around the Sun"], key: "B",
      act: {
        type: "grid", mode: "missing", title: "Search the grid", task: "Words run across → and down ↓. Tap the first and last letter of a word, then match it to a clue.",
        rows: ["ERYSKJD", "NORBITY", "ZTZSEAT", "UAXOLPL", "RTQWNPC", "MISLAND", "XOGQHVO", "FNAWIMB"],
        descs: [
          { opt: "A", text: "Movement of Earth that causes day and night" },
          { opt: "B", text: "A landform that is also known as tableland" },
          { opt: "C", text: "A waterbody that contains salty water" },
          { opt: "D", text: "A fixed path on which a planet moves around the Sun" },
        ],
      },
      hint: "First name each thing, then look for that word.",
    },
  ],
});

export const NSO2_PAPERS = [exercise, y2023, selfTest, sample];
export const NSO2_QUESTIONS: Question[] = NSO2_PAPERS.flatMap((p) => p.questions);
export const NSO2_EXAMS: Exam[] = NSO2_PAPERS.map((p) => p.exam);
