import type { Question } from "@/types/question";
import type { Exam } from "@/types/exam";
import type { OptId } from "@/components/activities/nso-play/types";
import { build, items, picItems, picOpts, statements } from "@/data/nso2";

/**
 * SOF National Science Olympiad (NSO) · Class 3 — one paper from the school's NSO pack.
 *
 *   NSO Practice – Class 3: Plants, Animals and Food    20 questions (Q16–20 Achievers)
 *
 * Wording and options are the printed ones. The worksheet came without a key; each answer
 * below was worked out from the question. Two need the figure read closely:
 *   Q9  — the box's opening is in the upper LEFT wall (beside arrow 2), not by the sun.
 *   Q18 — tracing every path from the two producers (a, h) to an end gives 9 chains.
 *
 * Pictures printed in the paper are crops in /public/papers/nso3/.
 */

const PQ = "Practice Questions";
const HOTS = "Achievers Section (HOTS)";
const both = { A: "B,C", B: "A,C", C: "A,B", D: "C" } as Record<OptId, string>;

/** Q18 and Q19's food web, laid out as printed. "a>b" means b eats a. */
const WEB = {
  nodes: [
    { id: "a", x: 45, y: 45 },
    { id: "b", x: 245, y: 45 },
    { id: "g", x: 540, y: 45 },
    { id: "c", x: 140, y: 145 },
    { id: "h", x: 355, y: 145 },
    { id: "i", x: 45, y: 245 },
    { id: "d", x: 245, y: 245 },
    { id: "e", x: 440, y: 245 },
    { id: "f", x: 650, y: 245 },
  ],
  edges: ["a>b", "a>c", "a>i", "b>g", "h>b", "h>c", "c>d", "d>i", "d>e", "e>g", "e>f", "f>g"],
};

const paper = build({
  key: "pa",
  grade: 3,
  examId: "nso-class3-plants-animals-food",
  code: "NSO-G3-PAF",
  title: "NSO Practice – Class 3: Plants, Animals and Food",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 3 NSO practice on plants, animals and food: how animals eat, parts of plants, food chains and food webs. 15 questions and 5 Achievers questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: PQ, topic: "How animals eat",
      text: "Select the odd one out on the basis of how the given animals eat their food.",
      options: picOpts("nso3/q1", ["Squirrel", "Rat", "Snake", "Guinea pig"]), key: "C",
      act: { type: "sort", title: "How does each one eat?", task: "Put each animal in the box for how it eats.", bins: ["Gnaws: bites and chews", "Swallows food whole"], items: picItems("nso3/q1", ["Squirrel", "Rat", "Snake", "Guinea pig"]), rule: { type: "odd" } },
      hint: "Some animals nibble with sharp front teeth. Others swallow their food without chewing.",
    },
    {
      n: 2, part: PQ, topic: "Eating habits",
      text: "Which of the following animals shows the eating habit similar to that of the animal shown in the figure?",
      media: "nso3/q2_fig",
      options: picOpts("nso3/q2", ["Rat", "Cow", "Goat", "Deer"]), key: "A",
      act: {
        type: "sort", title: "What does each animal eat?", task: "Think about what the crow in the figure eats. Then put each animal in its box.",
        bins: ["Eats only plants", "Eats only animals", "Eats plants and animals"],
        items: picItems("nso3/q2", ["Rat", "Cow", "Goat", "Deer"]),
        rule: { type: "inBin", bin: 2 },
      },
      hint: "A crow eats grains and fruits, and also insects and worms.",
    },
    {
      n: 3, part: PQ, topic: "Parts of a leaf",
      text: "I am a part of the leaf that carries water to it. I give rise to many thinner branches. I am a _______.",
      options: ["Leaf blade", "Lamina", "Mid vein", "None of these"], key: "C",
      act: { type: "clues", title: "Check the clues", task: "Tick every clue that fits each part.", quote: "I am a part of the leaf that carries water to it. I give rise to many thinner branches.", clues: ["Carries water to the leaf", "Gives rise to thinner branches"], rows: [{ opt: "A", label: "Leaf blade" }, { opt: "B", label: "Lamina" }, { opt: "C", label: "Mid vein" }, { opt: "D", label: "None of these" }] },
      hint: "Hold a leaf up to the light. Find the thick line running down its middle.",
    },
    {
      n: 4, part: PQ, topic: "Parts of a plant",
      text: "Leaves help a plant to _______.",
      options: ["Prepare its own food", "Breathe", "Stand erect", "Both (A) and (B)"], key: "D",
      act: { type: "judge", title: "What do leaves do?", task: "For each job, mark whether leaves help the plant do it.", labels: ["Yes", "No"], statements: statements(["Prepare its own food", "Breathe", "Stand erect"]), rule: { type: "falseSet", table: both } },
      hint: "Which part of the plant holds it upright: the leaves or the stem?",
    },
    {
      n: 5, part: PQ, topic: "Plants store food",
      text: "Select the plant among the following in which stem stores food.",
      options: ["Carrot", "Ginger", "Spinach", "Mango"], key: "B",
      act: { type: "sort", title: "Which part do we eat?", task: "Put each plant under the part of it that we eat.", bins: ["Root", "Stem", "Leaves", "Fruit"], items: items(["Carrot", "Ginger", "Spinach", "Mango"]), rule: { type: "inBin", bin: 1 } },
      hint: "One of these grows under the soil but has buds and joints, like a stem.",
    },
    {
      n: 6, part: PQ, topic: "Food chain",
      text: "P shows how each living organism gets its food and how they depend on one another for fulfilment of their food requirements. P is called _______.",
      options: ["Food series", "Food chain", "Food group", "All of these"], key: "B",
      act: { type: "clues", title: "Check the clues", task: "Tick every clue that fits each name.", quote: "P shows how each living organism gets its food and how they depend on one another for food.", clues: ["Shows how each living thing gets its food", "Shows how living things depend on one another"], rows: [{ opt: "A", label: "Food series" }, { opt: "B", label: "Food chain" }, { opt: "C", label: "Food group" }, { opt: "D", label: "All of these" }] },
      hint: "Grass → deer → tiger. What do we call this?",
    },
    {
      n: 7, part: PQ, topic: "Parts of a fruit",
      text: "What is the function of part P of an apple fruit?",
      media: "nso3/q7_fig",
      options: ["It gives sweet taste to the fruit.", "It helps in ripening of fruit.", "It gives rise to a new apple plant.", "None of these"], key: "C",
      act: { type: "judge", title: "What does part P do?", task: "Look at part P in the cut apple. Mark each sentence as true or false for part P.", labels: ["True", "False"], statements: statements(["It gives sweet taste to the fruit.", "It helps in ripening of fruit.", "It gives rise to a new apple plant."]), rule: { type: "pickTrue", none: "D" } },
      hint: "Part P is the small dark thing in the middle of the apple.",
    },
    {
      n: 8, part: PQ, topic: "Plants give food",
      text: "Which of these living things would die if there would be no green plants on Earth?",
      options: ["a and c only", "b and c only", "b and d only", "a, b, c and d"], key: "D",
      act: {
        type: "sort", title: "No green plants on Earth", task: "Put each living thing in a box. Think about where each one's food comes from.",
        bins: ["Would die", "Would live on"],
        items: ["a", "b", "c", "d"].map((l) => ({ id: l, label: l, caption: l, pic: `nso3/q8_${l}` })),
        rule: { type: "set", bin: 0, table: { A: "a|c", B: "b|c", C: "b|d", D: "a|b|c|d" } },
      },
      hint: "A dog eats meat. Where did the animal it eats get its food?",
    },
    {
      n: 9, part: PQ, topic: "Plants need sunlight",
      text: "A plant is placed in a black box with a small opening as shown in the given diagram. The black box is placed in a sunny place and the plant is watered daily. In which direction (1, 2, 3 or 4) will the plant grow after a few days?",
      options: ["1", "2", "3", "4"], key: "B",
      act: { type: "lightBox", title: "A plant in a dark box", task: "Look where light can get into the box. Pick the arrow the shoot will grow towards, then let the days pass." },
      hint: "Inside the box, light comes in only through the opening.",
    },
    {
      n: 10, part: PQ, topic: "Parts of a plant",
      text: "Which labelled part is seen only in an adult plant and not in a young plant?",
      media: "nso3/q10_fig",
      options: ["P", "R", "Q", "S"], key: "C",
      act: {
        type: "sort", title: "Young plant or adult plant?", task: "Find each label on the plant. Put it in the right box.",
        bins: ["A young plant has it too", "Only an adult plant has it"],
        items: [{ id: "P", label: "P", opt: "A" }, { id: "Q", label: "Q", opt: "C" }, { id: "R", label: "R", opt: "B" }, { id: "S", label: "S", opt: "D" }],
        rule: { type: "inBin", bin: 1 },
      },
      hint: "A young plant has roots, a stem and leaves. What comes later?",
    },
    {
      n: 11, part: PQ, topic: "Plants store food",
      text: "Which of these is NOT a modified root?",
      options: picOpts("nso3/q11", ["Sweet potato", "Garlic", "Turnip", "Radish"]), key: "B",
      act: { type: "sort", title: "Root or not?", task: "Put each one in the right box.", bins: ["Modified root", "Not a root"], items: picItems("nso3/q11", ["Sweet potato", "Garlic", "Turnip", "Radish"]), rule: { type: "inBin", bin: 1 } },
      hint: "One of these grows in cloves that each have a tiny bud.",
    },
    {
      n: 12, part: PQ, topic: "How animals eat",
      text: "Select the INCORRECT statement out of the following.",
      options: ["Cows and buffaloes eat their food in a similar manner as the goat.", "Lions and wolves eat their food in a similar manner as a hyena.", "Butterflies and mosquitoes eat their food in a similar manner as a leech.", "None of these"], key: "D",
      act: { type: "judge", title: "Check each statement", task: "Mark each statement correct or incorrect.", labels: ["Correct", "Incorrect"], statements: statements(["Cows and buffaloes eat their food in a similar manner as the goat.", "Lions and wolves eat their food in a similar manner as a hyena.", "Butterflies and mosquitoes eat their food in a similar manner as a leech."]), rule: { type: "pickFalse", none: "D" } },
      hint: "Think: chewing, tearing, or sucking.",
    },
    {
      n: 13, part: PQ, topic: "How animals eat",
      text: "Unscramble the letters given in the box to get the name of an animal. Now, select the correct option regarding this animal.\nA E W R T M O R H",
      options: ["It sucks blood.", "It carries load for us.", "It has a long sticky tongue.", "It swallows soil."], key: "D",
      act: { type: "unscramble", category: "animal", word: "AEWRTMORH", title: "Unscramble the animal", task: "Tap the letters in order to spell the animal. Then pick what is true about it." },
      hint: "This animal lives in the soil and comes out when it rains.",
    },
    {
      n: 14, part: PQ, topic: "How animals breathe",
      text: "Match column I with column II and select the correct option.\nColumn I: (a) Tiger, (b) Ant, (c) Fish, (d) Butterfly, (e) Gorilla\nColumn II: 1. Gills, 2. Lungs, 3. Spiracles",
      options: ["(a)-2, (b)-3, (c)-1, (d)-3, (e)-2", "(a)-3, (b)-3, (c)-1, (d)-2, (e)-3", "(a)-1, (b)-1, (c)-2, (d)-2, (e)-3", "(a)-3, (b)-3, (c)-2, (d)-1, (e)-3"], key: "A",
      act: {
        type: "slots", variant: "match", title: "How does each animal breathe?", task: "Drop a breathing part on each animal. A part can be used more than once.",
        slots: [{ id: "a", label: "(a) Tiger" }, { id: "b", label: "(b) Ant" }, { id: "c", label: "(c) Fish" }, { id: "d", label: "(d) Butterfly" }, { id: "e", label: "(e) Gorilla" }],
        tiles: [{ id: "1", label: "1. Gills" }, { id: "2", label: "2. Lungs" }, { id: "3", label: "3. Spiracles" }], reuse: true,
        rule: { type: "values", table: { A: "2|3|1|3|2", B: "3|3|1|2|3", C: "1|1|2|2|3", D: "3|3|2|1|3" } },
      },
      hint: "Insects breathe through tiny holes on their body.",
    },
    {
      n: 15, part: PQ, topic: "How animals eat",
      text: "Animals that gnaw _______.",
      options: ["Have very sharp front teeth", "Bite food repeatedly and chew it hard", "Do not bite or chew their food", "Both (A) and (B)"], key: "D",
      act: { type: "judge", title: "Animals that gnaw", task: "Think of a rat or a squirrel eating a nut. Mark each sentence true or false.", labels: ["True", "False"], statements: statements(["Have very sharp front teeth", "Bite food repeatedly and chew it hard", "Do not bite or chew their food"]), rule: { type: "falseSet", table: both } },
      hint: "Gnawing means nibbling again and again.",
    },
    {
      n: 16, part: HOTS, topic: "Shapes of leaves",
      text: "Study the given classification chart carefully and identify d, e, f and g.\nShapes of leaves → Oval → d · e → Lotus · Heart-shaped → f · g → Pine",
      options: ["d-Peepal, e-Spear-shaped, f-Guava, g-Spear-shaped", "d-Guava, e-Round, f-Peepal, g-Needle-shaped", "d-Peepal, e-Round, f-Guava, g-Hand-shaped", "d-Guava, e-Needle-shaped, f-Cactus, g-Hand-shaped"], key: "B",
      act: {
        type: "slots", variant: "match", title: "Complete the chart", task: "Fill d, e, f and g. A shape card can be used more than once.",
        slots: [{ id: "d", label: "d: a plant with oval leaves" }, { id: "e", label: "e: the shape of a lotus leaf" }, { id: "f", label: "f: a plant with heart-shaped leaves" }, { id: "g", label: "g: the shape of a pine leaf" }],
        tiles: ["Peepal", "Guava", "Cactus", "Round", "Spear-shaped", "Needle-shaped", "Hand-shaped"].map((t) => ({ id: t, label: t })), reuse: true,
        rule: { type: "values", table: { A: "Peepal|Spear-shaped|Guava|Spear-shaped", B: "Guava|Round|Peepal|Needle-shaped", C: "Peepal|Round|Guava|Hand-shaped", D: "Guava|Needle-shaped|Cactus|Hand-shaped" } },
      },
      hint: "A peepal leaf ends in a long, thin tip and is wide at the base.",
    },
    {
      n: 17, part: HOTS, topic: "Animals need air",
      text: "Farheen placed a grasshopper and a dish of water in a sealed glass tank. However, after few minutes, the grasshopper died. The grasshopper died due to the lack of _______.\n1. Air   2. Food   3. Water",
      media: "nso3/q17_fig",
      options: ["1 only", "1 and 2 only", "2 and 3 only", "1, 2 and 3"], key: "A",
      act: {
        type: "sort", title: "What went wrong in the tank?", task: "Put each need in a box. Remember: it died after a few minutes.",
        bins: ["Missing, and kills in minutes", "Missing, but takes days", "It is in the tank"],
        items: ["Air", "Food", "Water"].map((w) => ({ id: w, label: w })),
        rule: { type: "set", bin: 0, table: { A: "Air", B: "Air|Food", C: "Food|Water", D: "Air|Food|Water" } },
      },
      hint: "The tank is sealed. What can no longer get in?",
    },
    {
      n: 18, part: HOTS, topic: "Food web",
      text: "Study the given food web. How many food chains are there in the food web?",
      options: ["9", "11", "13", "16"], key: "A",
      act: { type: "web", mode: "count", title: "Trace every food chain", task: "An arrow points from the food to the one that eats it. Tap along the arrows from a start to an end, then save the chain. Save every chain you can find.", ...WEB },
      hint: "Every chain starts at a or h, because nothing in the web feeds them.",
    },
    {
      n: 19, part: HOTS, topic: "Food web",
      text: "Study the given food web. Which one of the following shows the correct grouping of the various organisms in the food web?",
      options: ["Producers: a, h · Herbivores: c · Omnivores: b · Carnivores: i, g, e, f, d", "Producers: a, h · Herbivores: c, d · Omnivores: b · Carnivores: i, g, e, f", "Producers: a, h · Herbivores: b, c · Omnivores: i, g · Carnivores: d, e, f", "Producers: a, h · Herbivores: b, c · Omnivores: i · Carnivores: d, e, f, g"], key: "D",
      act: {
        type: "web", mode: "tag", title: "Name each group", task: "Tap an organism to see what it eats, then name its group.", ...WEB,
        table: { A: "a,h|c|b|i,g,e,f,d", B: "a,h|c,d|b|i,g,e,f", C: "a,h|b,c|i,g|d,e,f", D: "a,h|b,c|i|d,e,f,g" },
      },
      hint: "An omnivore eats both a producer and an animal.",
    },
    {
      n: 20, part: HOTS, topic: "Food web",
      text: "In the given food web, a decrease in the sparrow population is likely to cause _______.\n1. A decrease in the plant population\n2. An increase in the lizard population\n3. No change in the caterpillar population",
      options: ["1 and 3 only", "1 and 2 only", "2 and 3 only", "2 only"], key: "B",
      act: {
        type: "effect", title: "Fewer sparrows", task: "Sparrows go down. Set what happens to each of the others, one step at a time along the arrows.",
        nodes: [
          { id: "Sparrow", x: 140, y: 45 },
          { id: "Plant", x: 470, y: 145 },
          { id: "Caterpillar", x: 580, y: 45 },
          { id: "Snake", x: 140, y: 245 },
          { id: "Lizard", x: 580, y: 245 },
        ],
        edges: ["Plant>Caterpillar", "Caterpillar>Sparrow", "Caterpillar>Lizard", "Sparrow>Snake", "Lizard>Snake"],
        change: { who: "Sparrow", dir: "down" },
        statements: [
          { id: "1", who: "Plant", dir: "down", text: "A decrease in the plant population" },
          { id: "2", who: "Lizard", dir: "up", text: "An increase in the lizard population" },
          { id: "3", who: "Caterpillar", dir: "same", text: "No change in the caterpillar population" },
        ],
        table: { A: "1,3", B: "1,2", C: "2,3", D: "2" },
      },
      hint: "Start with what sparrows eat. If fewer of them are eaten, what happens to them?",
    },
  ],
});

export const NSO3_PAPERS = [paper];
export const NSO3_QUESTIONS: Question[] = NSO3_PAPERS.flatMap((p) => p.questions);
export const NSO3_EXAMS: Exam[] = NSO3_PAPERS.map((p) => p.exam);
