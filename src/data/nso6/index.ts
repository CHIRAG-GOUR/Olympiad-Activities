import type { Question } from "@/types/question";
import type { Exam } from "@/types/exam";
import type { JudgeCfg, OptId, SlotsCfg, CluesCfg, SortCfg } from "@/components/activities/nso-play/types";
import { build, items, picItems, statements } from "@/data/nso2";

/**
 * SOF National Science Olympiad (NSO) · Class 6 — five worksheets from the school's NSO pack.
 *
 *   1. NSO Practice – Class 6: Sorting Materials into Groups   25 questions (key supplied)
 *   2. NSO Practice – Class 6: Separation of Substances        25 questions (no key; worked out)
 *   3. NSO Practice – Class 6: Fun with Magnets                25 questions (key supplied)
 *   4. NSO Practice – Class 6: Sorting Materials (Set 2)       20 questions (key supplied)
 *   5. NSO Practice – Class 6: Components of Food              25 questions (no key; worked out)
 *
 * Wording and options are the printed ones. Keys changed from the supplied sheet:
 *   Sorting Q5  A → C  (wood that will not bend shows rigidity, not elasticity)
 *   Set 2   Q9  C → D  (filtration is a method; insolubility is the property asked for)
 * Reworded so that exactly one option is right: Sorting Q6, Q12, Q18; Separation Q5, Q13, Q15, Q18, Q25;
 * Magnets Q1, Q8, Q10, Q16, Q20, Q22 (broken ends of a magnet attract); Food Q9 (heat fades the
 * starch-iodine colour). The key letters did not change.
 * Set 2 Q2's printed graph put water at 2 and plastic at 0, so both wood and plastic floated;
 * it is redrawn with real densities. Pictures are in /public/papers/nso6/.
 */

const PQ = "Practice Questions";
export type Four = [string, string, string, string];
const ABCD: OptId[] = ["A", "B", "C", "D"];

/** One blank in the sentence; the tile dropped there is the option. */
export const blank = (title: string, task: string, text: string, opts: Four, tiles: Four = opts): SlotsCfg => ({
  type: "slots", variant: "sentence", title, task, text,
  slots: [{ id: "x", label: "blank" }],
  tiles: tiles.map((t) => ({ id: t, label: t })),
  rule: { type: "values", table: Object.fromEntries(ABCD.map((o, i) => [o, tiles[i]])) },
});
/** Mark each printed option with one of two labels; the one marked `labels[0]` is the answer. */
export const judge = (title: string, task: string, opts: Four, labels: [string, string] = ["True", "False"], pickFalse = false): JudgeCfg => ({
  type: "judge", title, task, labels, statements: statements(opts), rule: { type: pickFalse ? "pickFalse" : "pickTrue" },
});
/** Tick every clue each option fits; the option that fits every clue is the answer. */
export const clues = (title: string, task: string, list: string[], opts: Four, quote?: string): CluesCfg => ({
  type: "clues", title, task, clues: list, rows: ABCD.map((o, i) => ({ opt: o, label: opts[i] })), ...(quote ? { quote } : {}),
});
/** Put each option in a box; the one alone in box `bin` is the answer. */
export const sort = (title: string, task: string, bins: string[], opts: Four, bin: number): SortCfg => ({
  type: "sort", title, task, bins, items: items(opts), rule: { type: "inBin", bin },
});
/** The bins are the printed methods; several mixtures go to their method and `item` decides. */
const method = (title: string, bins: Four, mixtures: string[], item: string): SortCfg => ({
  type: "sort", title, task: "Put each mixture in the box of the method that separates it best.", bins,
  items: mixtures.map((m, i) => ({ id: `m${i}`, label: m })), rule: { type: "where", item },
});

/* ───────────── 1. Sorting materials into groups ───────────── */

const P1 = {
  q1: ["Transparency", "Solubility", "Density", "Hardness"] as Four,
  q2: ["Hardness", "Ductility", "Solubility", "Conductivity"] as Four,
  q3: ["Shape", "Density", "Texture", "Luster"] as Four,
  q5: ["Elasticity", "Hardness", "Rigidity", "Transparency"] as Four,
  q14: ["Hardness", "Luster", "Flexibility", "Solubility"] as Four,
  q17: ["Malleability", "Solubility", "Reaction to air (rusting)", "Conductivity"] as Four,
  q20: ["Brittleness", "Flexibility", "Transparency", "Hardness"] as Four,
  q25: ["Transparency", "Density", "Porosity", "Conductivity"] as Four,
};

const sorting = build({
  key: "sm",
  grade: 6,
  examId: "nso-class6-sorting-materials",
  code: "NSO-G6-SORTING",
  title: "NSO Practice – Class 6: Sorting Materials into Groups",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 6 NSO practice on the properties of materials: density, solubility, transparency, hardness, flexibility and conduction. 25 questions.",
  minutesPerQuestion: 2,
  questions: [
    {
      n: 1, part: PQ, topic: "Density",
      text: "A student tries to mix two liquids and finds that one floats on the other. What property is being tested indirectly?",
      options: P1.q1, key: "C",
      act: clues("Which property is it?", "Tick every clue that fits each property.", ["It decides whether one thing floats on another", "It compares how heavy things are for their size"], P1.q1),
      hint: "Oil floats on water. What is different about the oil?",
    },
    {
      n: 2, part: PQ, topic: "Solubility",
      text: "A metal key is placed in four different solutions. It dissolves in one. Which property of the metal is being tested indirectly?",
      options: P1.q2, key: "C",
      act: blank("Name the property", "Drop a property into the blank.", "The key dissolves in one solution. This tests its {x}.", P1.q2),
      hint: "Which property is about dissolving?",
    },
    {
      n: 3, part: PQ, topic: "Density",
      text: "A glass marble and a sponge of the same size are dipped in water. One sinks and the other floats. What property differentiates them?",
      options: P1.q3, key: "B",
      act: clues("Same size, different result", "Tick every clue that fits each property.", ["It can differ even when the size is the same", "It decides whether a thing sinks or floats"], P1.q3),
      hint: "Same size, but one is much heavier for its size.",
    },
    {
      n: 4, part: PQ, topic: "Solubility and transparency",
      text: "Which of these materials is most likely to be insoluble and transparent?",
      options: ["Chalk", "Salt", "Plastic sheet", "Sugar"], key: "C",
      act: clues("Two clues", "Tick every clue that fits each material.", ["Does not dissolve in water", "You can see clearly through it"], ["Chalk", "Salt", "Plastic sheet", "Sugar"]),
      hint: "Three of these vanish when stirred into water.",
    },
    {
      n: 5, part: PQ, topic: "Rigidity",
      text: "A student tries to bend a piece of wood but fails. What property is the wood exhibiting?",
      options: P1.q5, key: "C",
      act: blank("Name the property", "Drop a property into the blank.", "The wood will not bend. It shows {x}.", P1.q5),
      hint: "An elastic band stretches back. A thick plank does not bend at all.",
    },
    {
      n: 6, part: PQ, topic: "Solubility",
      text: "Which pair shows opposite properties in terms of solubility in water?",
      options: ["Salt and sugar", "Oil and vinegar", "Lemon juice and sugar", "Tea and coffee"], key: "B",
      act: {
        type: "sort", title: "Dissolves or not?", task: "Put each one in a box.", bins: ["Dissolves or mixes in water", "Does not dissolve or mix"],
        items: ["Salt", "Oil", "Vinegar", "Lemon juice", "Sugar", "Tea", "Coffee"].map((w, i) => ({ id: `w${i}`, label: w })),
        rule: { type: "split", table: { A: "Salt|Sugar", B: "Vinegar|Oil", C: "Lemon juice|Sugar", D: "Tea|Coffee" } },
      },
      hint: "Look for a pair where one goes in each box.",
    },
    {
      n: 7, part: PQ, topic: "Transparency",
      text: "Which is the best reason why a glass window is preferred over a wooden one for lighting?",
      options: ["It is cheaper", "It is transparent", "It is shiny", "It is stronger"], key: "B",
      act: judge("Letting light in", "Mark each reason: does it explain why light comes in?", ["It is cheaper", "It is transparent", "It is shiny", "It is stronger"], ["Lets light in", "Not about light"]),
      hint: "Light has to pass through the window.",
    },
    {
      n: 8, part: PQ, topic: "Solubility",
      text: "You mix salt in water and it disappears. What does this show?",
      options: ["Salt is hard", "Salt is soluble", "Water becomes salty", "Water is insoluble"], key: "B",
      act: judge("Where did the salt go?", "Mark each sentence: does it explain why the salt disappears?", ["Salt is hard", "Salt is soluble", "Water becomes salty", "Water is insoluble"], ["Explains it", "Does not explain it"]),
      hint: "The question asks about a property of salt.",
    },
    {
      n: 9, part: PQ, topic: "Flexibility",
      text: "Which of the following is most likely to be both flexible and waterproof?",
      options: ["Glass", "Plastic", "Cloth", "Paper"], key: "B",
      act: clues("Two clues", "Tick every clue that fits each material.", ["Bends without breaking", "Water cannot pass through it"], ["Glass", "Plastic", "Cloth", "Paper"]),
      hint: "Think of a raincoat.",
    },
    {
      n: 10, part: PQ, topic: "Conduction of heat",
      text: "A student wants to test whether a metal rod is a good conductor of heat. Which activity will best help?",
      options: ["Soaking it in water", "Rubbing it against a stone", "Heating one end and touching the other end", "Placing it in the sun"], key: "C",
      act: judge("Plan the test", "Mark each activity: does it show heat moving along the rod?", ["Soaking it in water", "Rubbing it against a stone", "Heating one end and touching the other end", "Placing it in the sun"], ["Shows heat moving", "Does not"]),
      hint: "A conductor carries heat from one place to another.",
    },
    {
      n: 11, part: PQ, topic: "Insulators",
      text: "Why are electrical wires often coated with plastic?",
      options: ["Plastic is flexible", "Plastic is a good conductor", "Plastic prevents rusting", "Plastic is an insulator"], key: "D",
      act: judge("Safe to touch", "Mark each one: does it keep you safe from an electric shock?", ["Plastic is flexible", "Plastic is a good conductor", "Plastic prevents rusting", "Plastic is an insulator"], ["Keeps you safe", "Not the reason"]),
      hint: "Electricity must not reach your hand.",
    },
    {
      n: 12, part: PQ, topic: "Transparency",
      text: "A student wants to find out whether a brittle material is transparent. Which test should be used?",
      options: ["Try to bend it", "Check if light passes through", "Drop it to see if it breaks", "Feel its weight"], key: "B",
      act: judge("Pick the test", "Mark each test: does it show the material is transparent?", ["Try to bend it", "Check if light passes through", "Drop it to see if it breaks", "Feel its weight"], ["Shows transparency", "Does not"]),
      hint: "Transparent means light goes through.",
    },
    {
      n: 13, part: PQ, topic: "Solubility",
      text: "A student puts sand and salt in water. After stirring, one settles while the other dissolves. What does this show about their properties?",
      options: ["Both are insoluble", "Sand is denser than salt", "Sand is insoluble and salt is soluble", "Salt is heavier than sand"], key: "C",
      act: judge("What did the stirring show?", "Mark each sentence: is it what this test shows?", ["Both are insoluble", "Sand is denser than salt", "Sand is insoluble and salt is soluble", "Salt is heavier than sand"], ["Shown by the test", "Not shown"]),
      hint: "One stays as grains, one disappears.",
    },
    {
      n: 14, part: PQ, topic: "Hardness",
      text: "Two materials look similar but one can scratch glass while the other can't. What property is being compared?",
      options: P1.q14, key: "A",
      act: blank("Name the property", "Drop a property into the blank.", "One can scratch glass and the other cannot. This compares their {x}.", P1.q14),
      hint: "A diamond scratches glass.",
    },
    {
      n: 15, part: PQ, topic: "Choosing materials",
      text: "Why is cotton a better choice than plastic for making clothes?",
      options: ["Cotton is harder", "Cotton is waterproof", "Cotton is breathable and absorbs sweat", "Cotton is shiny"], key: "C",
      act: judge("Is it true of cotton?", "Mark each sentence true or false for cotton.", ["Cotton is harder", "Cotton is waterproof", "Cotton is breathable and absorbs sweat", "Cotton is shiny"]),
      hint: "Think of a cotton T-shirt on a hot day.",
    },
    {
      n: 16, part: PQ, topic: "Solubility",
      text: "You have two transparent liquids. One mixes completely in water, the other doesn't. What are they likely to be?",
      options: ["Vinegar and oil", "Milk and lemon juice", "Salt water and tea", "Petrol and kerosene"], key: "A",
      act: clues("Two liquids", "Tick every clue that fits each pair.", ["One of them mixes completely with water", "The other does not mix with water"], ["Vinegar and oil", "Milk and lemon juice", "Salt water and tea", "Petrol and kerosene"]),
      hint: "Which liquid floats on water as a layer?",
    },
    {
      n: 17, part: PQ, topic: "Rusting",
      text: "A metal ring is left outside and turns reddish-brown. What material property does this change indicate?",
      options: P1.q17, key: "C",
      act: blank("Name the change", "Drop a property into the blank.", "The ring turns reddish-brown in the open. This shows its {x}.", P1.q17),
      hint: "Old iron gates go reddish-brown.",
    },
    {
      n: 18, part: PQ, topic: "Transparency",
      text: "A student needs a material that allows light but not water to pass through. Which one should they choose?",
      options: ["Aluminium foil", "Cotton cloth", "Net curtain", "Transparent glass"], key: "D",
      act: clues("Two clues", "Tick every clue that fits each material.", ["Lets light pass through clearly", "Stops water"], ["Aluminium foil", "Cotton cloth", "Net curtain", "Transparent glass"]),
      hint: "Water soaks through cloth and runs through a net. Foil blocks light.",
    },
    {
      n: 19, part: PQ, topic: "Density",
      text: "A wooden cube and an iron cube of the same size feel different in weight. Why?",
      options: ["Iron is smaller", "Wood is more dense", "Iron has greater mass", "Wood is hollow"], key: "C",
      act: judge("Same size cubes", "Mark each sentence true or false.", ["Iron is smaller", "Wood is more dense", "Iron has greater mass", "Wood is hollow"]),
      hint: "The cubes are the same size and both are solid.",
    },
    {
      n: 20, part: PQ, topic: "Flexibility",
      text: "A chalk piece breaks easily while a copper wire bends. What property of copper does this show?",
      options: P1.q20, key: "B",
      act: blank("Name the property", "Drop a property into the blank.", "The copper wire bends without breaking. It shows {x}.", P1.q20),
      hint: "Breaking easily is what the chalk shows.",
    },
    {
      n: 21, part: PQ, topic: "Choosing materials",
      text: "Which is the most logical reason for choosing glass for making spectacles?",
      options: ["Glass is hard", "Glass is soluble", "Glass is transparent and durable", "Glass is shiny"], key: "C",
      act: clues("What spectacles need", "Tick every need each reason covers.", ["You can see through it", "It lasts a long time"], ["Glass is hard", "Glass is soluble", "Glass is transparent and durable", "Glass is shiny"]),
      hint: "What must a lens let through?",
    },
    {
      n: 22, part: PQ, topic: "Density and solubility",
      text: "Why do oil and water form separate layers when mixed?",
      options: ["Oil is heavier", "Oil is soluble", "Oil is less dense and insoluble in water", "Oil is sticky"], key: "C",
      act: clues("Two layers", "Tick every clue each reason explains.", ["Why the oil stays on top", "Why the oil does not mix in"], ["Oil is heavier", "Oil is soluble", "Oil is less dense and insoluble in water", "Oil is sticky"]),
      hint: "Which layer is on top?",
    },
    {
      n: 23, part: PQ, topic: "Conduction of heat",
      text: "Why do we use metals for making cooking utensils?",
      options: ["They are flexible", "They do not rust", "They conduct heat well", "They are soluble"], key: "C",
      act: judge("Cooking pots", "Mark each one: does it help food cook?", ["They are flexible", "They do not rust", "They conduct heat well", "They are soluble"], ["Helps food cook", "Not the reason"]),
      hint: "Heat from the flame must reach the food.",
    },
    {
      n: 24, part: PQ, topic: "Choosing materials",
      text: "A plastic bottle is transparent, lightweight and flexible. Which of these is NOT a reason for its use in packaging?",
      options: ["It is waterproof", "It is soluble in water", "It is unbreakable", "It is cheap to produce"], key: "B",
      act: judge("Is it true of a plastic bottle?", "Mark each sentence true or false for a plastic bottle.", ["It is waterproof", "It is soluble in water", "It is unbreakable", "It is cheap to produce"], ["True", "False"], true),
      hint: "Would a bottle that dissolves hold water?",
    },
    {
      n: 25, part: PQ, topic: "Porosity",
      text: "What property of sponge allows it to soak up water despite being a solid?",
      options: P1.q25, key: "C",
      act: blank("Name the property", "Drop a property into the blank.", "A sponge soaks up water because of its {x}.", P1.q25),
      hint: "Look closely at a sponge: it is full of tiny holes.",
    },
  ],
});

/* ───────────── 2. Separation of substances ───────────── */

const sepa = build({
  key: "ss",
  grade: 6,
  examId: "nso-class6-separation",
  code: "NSO-G6-SEPARATION",
  title: "NSO Practice – Class 6: Separation of Substances",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 6 NSO practice on separating mixtures: hand picking, winnowing, sieving, magnets, sedimentation, decantation, filtration and evaporation. 25 questions.",
  minutesPerQuestion: 2,
  questions: [
    {
      n: 1, part: PQ, topic: "Magnetic separation",
      text: "A student wants to remove iron nails from a mixture of iron nails and sawdust. Which method would be the most effective and fastest?",
      options: ["Hand picking", "Magnetic separation", "Sedimentation", "Filtration"], key: "B",
      act: method("Match mixture and method", ["Hand picking", "Magnetic separation", "Sedimentation", "Filtration"], ["Iron nails and sawdust", "Big stones in rice", "Sand settling in water", "Tea leaves and tea"], "Iron nails and sawdust"),
      hint: "Which of these attracts iron?",
    },
    {
      n: 2, part: PQ, topic: "Sedimentation and decantation",
      text: "Which of the following mixtures can be separated by decantation only after sedimentation?",
      options: ["Salt and water", "Oil and water", "Sand and water", "Milk and water"], key: "C",
      act: sort("Does it settle?", "Leave each mixture to stand. Put it in a box.", ["A solid settles at the bottom", "Nothing settles"], ["Salt and water", "Oil and water", "Sand and water", "Milk and water"], 0),
      hint: "Sedimentation means a solid sinks to the bottom.",
    },
    {
      n: 3, part: PQ, topic: "Filtration",
      text: "Why is filtration not suitable for separating salt from saltwater?",
      options: ["Salt is too heavy", "Salt is transparent", "Salt is soluble", "Salt is magnetic"], key: "C",
      act: blank("Through the filter", "Drop a reason into the blank.", "Salt goes through the filter paper with the water because {x}.", ["Salt is too heavy", "Salt is transparent", "Salt is soluble", "Salt is magnetic"]),
      hint: "Can you see salt grains in saltwater?",
    },
    {
      n: 4, part: PQ, topic: "Hand picking",
      text: "A mixture of rice and small stones is best separated by:",
      options: ["Filtration", "Winnowing", "Hand picking", "Magnetic separation"], key: "C",
      act: method("Match mixture and method", ["Filtration", "Winnowing", "Hand picking", "Magnetic separation"], ["Rice and small stones", "Grain and husk", "Iron pins and sand", "Chalk powder and water"], "Rice and small stones"),
      hint: "The stones are big enough to see and pick out.",
    },
    {
      n: 5, part: PQ, topic: "Filtration",
      text: "Tap water is poured through a simple cloth filter at home. What is the main reason?",
      options: ["To remove salt", "To remove bacteria", "To remove large visible impurities", "To improve taste"], key: "C",
      act: judge("What can a filter catch?", "Mark each one: can a cloth filter do it?", ["To remove salt", "To remove bacteria", "To remove large visible impurities", "To improve taste"], ["A filter does this", "A filter cannot"]),
      hint: "A filter holds back bits that do not dissolve and are big enough to stop.",
    },
    {
      n: 6, part: PQ, topic: "Magnetic separation",
      text: "Which method can separate a mixture of sand and iron filings most efficiently?",
      options: ["Hand picking", "Filtration", "Magnetic separation", "Sieving"], key: "C",
      act: method("Match mixture and method", ["Hand picking", "Filtration", "Magnetic separation", "Sieving"], ["Sand and iron filings", "Stones in pulses", "Chalk in water", "Flour and bran"], "Sand and iron filings"),
      hint: "Iron filings are too tiny to pick by hand.",
    },
    {
      n: 7, part: PQ, topic: "Filtration",
      text: "You are given a mixture of dry tea leaves and water. What should be the first step to separate them?",
      options: ["Sedimentation", "Filtration", "Decantation", "Evaporation"], key: "B",
      act: clues("First step", "Tick every clue that fits each method.", ["Works on solid bits in a liquid", "Takes the leaves out in one go"], ["Sedimentation", "Filtration", "Decantation", "Evaporation"]),
      hint: "What do you pour tea through at home?",
    },
    {
      n: 8, part: PQ, topic: "Evaporation",
      text: "In which case is evaporation used for separation?",
      options: ["Wheat and husk", "Oil and water", "Salt from seawater", "Iron and sulphur"], key: "C",
      act: sort("Evaporate or not?", "Put each mixture in a box.", ["Separated by evaporation", "Separated another way"], ["Wheat and husk", "Oil and water", "Salt from seawater", "Iron and sulphur"], 0),
      hint: "Which one leaves something behind when the water dries up?",
    },
    {
      n: 9, part: PQ, topic: "Sieving",
      text: "Which separation method depends most on the size of particles?",
      options: ["Hand picking", "Sieving", "Magnetic separation", "Evaporation"], key: "B",
      act: blank("Size matters", "Drop a method into the blank.", "Small pieces fall through the holes and big pieces stay on top in {x}.", ["Hand picking", "Sieving", "Magnetic separation", "Evaporation"]),
      hint: "Think of flour and a mesh with holes.",
    },
    {
      n: 10, part: PQ, topic: "Choosing a method",
      text: "Which pair shows a mixture and the correct method of separation?",
      options: ["Milk and cream - Magnetic separation", "Sand and water - Sieving", "Salt and water - Filtration", "Muddy water - Filtration"], key: "D",
      act: judge("Check each pair", "Mark each mixture and method as a right or a wrong match.", ["Milk and cream - Magnetic separation", "Sand and water - Sieving", "Salt and water - Filtration", "Muddy water - Filtration"], ["Right match", "Wrong match"]),
      hint: "Can a filter hold back mud? Can it hold back dissolved salt?",
    },
    {
      n: 11, part: PQ, topic: "Filtration",
      text: "Why can't we use filtration to separate sugar from sugar solution?",
      options: ["Sugar is sticky", "Sugar is heavier", "Sugar is soluble", "Sugar is magnetic"], key: "C",
      act: blank("Through the filter", "Drop a reason into the blank.", "Sugar goes through the filter paper because {x}.", ["Sugar is sticky", "Sugar is heavier", "Sugar is soluble", "Sugar is magnetic"]),
      hint: "Where are the sugar grains in a sugar solution?",
    },
    {
      n: 12, part: PQ, topic: "Winnowing",
      text: "Which technique is most commonly used in villages to separate chaff from grain?",
      options: ["Hand picking", "Sieving", "Winnowing", "Decantation"], key: "C",
      act: method("Match mixture and method", ["Hand picking", "Sieving", "Winnowing", "Decantation"], ["Chaff and grain", "Stones in rice", "Flour and bran", "Water over settled mud"], "Chaff and grain"),
      hint: "Farmers drop the grain from a height while the wind blows.",
    },
    {
      n: 13, part: PQ, topic: "Filtration and evaporation",
      text: "Which of the following can be separated by dissolving in water, then filtration and evaporation?",
      options: ["Sand and salt", "Salt and sugar", "Salt and water", "Sand and chalk"], key: "A",
      act: clues("Filter, then evaporate", "Stir each mixture into water. Tick every step that gets one part out.", ["Filtration holds back one part", "Evaporation leaves the other part"], ["Sand and salt", "Salt and sugar", "Salt and water", "Sand and chalk"]),
      hint: "One part must not dissolve and the other must dissolve.",
    },
    {
      n: 14, part: PQ, topic: "Decantation",
      text: "Why is it important to decant muddy water before filtering it?",
      options: ["To reduce smell", "To save filter paper", "To remove heavy particles", "To kill germs"], key: "C",
      act: judge("Pour off first", "Mark each one: is it what pouring off the top water does?", ["To reduce smell", "To save filter paper", "To remove heavy particles", "To kill germs"], ["What decanting does", "Not what it does"]),
      hint: "After the mud settles, what stays behind in the pot?",
    },
    {
      n: 15, part: PQ, topic: "Sieving",
      text: "What property of salt makes it impossible to separate from salt water using a sieve?",
      options: ["It is magnetic", "It is soluble", "It is sticky", "It is transparent"], key: "B",
      act: blank("Through the sieve", "Drop a property into the blank.", "Salt in water cannot be held back by a sieve because {x}.", ["It is magnetic", "It is soluble", "It is sticky", "It is transparent"]),
      hint: "Once it is in water, are there any grains left to catch?",
    },
    {
      n: 16, part: PQ, topic: "Sedimentation and decantation",
      text: "After filtration, a student finds tiny particles still suspended in water. What method should be used next?",
      options: ["Hand picking", "Decantation", "Sedimentation followed by decantation", "Sieving"], key: "C",
      act: clues("Tiny floating bits", "Tick every clue that fits each method.", ["Works on bits too tiny to pick or sieve", "Lets the bits settle before pouring"], ["Hand picking", "Decantation", "Sedimentation followed by decantation", "Sieving"]),
      hint: "Leave it to stand first.",
    },
    {
      n: 17, part: PQ, topic: "Evaporation",
      text: "A student heats a salt solution until no liquid is left. What does he observe?",
      options: ["Crystals of salt remain", "Salt evaporates with water", "Water turns to ice", "Nothing remains"], key: "A",
      act: judge("After heating", "Mark each one: will he see it?", ["Crystals of salt remain", "Salt evaporates with water", "Water turns to ice", "Nothing remains"], ["Will see it", "Will not"]),
      hint: "Only the water goes off as vapour.",
    },
    {
      n: 18, part: PQ, topic: "Winnowing",
      text: "Why is a magnet a better choice than winnowing for separating iron nails from sawdust?",
      options: ["They are the same color", "Iron nails are too small", "Magnetic separation is faster", "Their weight difference is not useful in wind"], key: "C",
      act: judge("Wind or magnet?", "Mark each sentence true or false.", ["They are the same color", "Iron nails are too small", "Magnetic separation is faster", "Their weight difference is not useful in wind"]),
      hint: "Which method pulls every nail out at once?",
    },
    {
      n: 19, part: PQ, topic: "Decantation",
      text: "What makes decantation possible in a muddy water mixture?",
      options: ["Sand dissolves in water", "Sand floats on top", "Sand settles at the bottom due to gravity", "Sand reacts with water"], key: "C",
      act: judge("Muddy water", "Mark each sentence true or false.", ["Sand dissolves in water", "Sand floats on top", "Sand settles at the bottom due to gravity", "Sand reacts with water"]),
      hint: "Leave muddy water in a glass. Where does the sand go?",
    },
    {
      n: 20, part: PQ, topic: "Order of methods",
      text: "A mixture contains salt, sand, and iron filings. What is the best order of methods to separate all components?",
      options: ["Magnetic separation → Filtration → Evaporation", "Sieving → Hand picking → Decantation", "Filtration → Decantation → Sieving", "Magnetic separation → Sedimentation → Distillation"], key: "A",
      act: {
        type: "slots", variant: "steps", title: "Plan the order", task: "Drop a method on each step. Water is stirred in after the iron is out.",
        slots: [{ id: "s1", label: "1. Take out the iron filings" }, { id: "s2", label: "2. Take out the sand" }, { id: "s3", label: "3. Get the salt back" }],
        tiles: ["Magnetic separation", "Filtration", "Evaporation", "Sieving", "Hand picking", "Decantation", "Sedimentation", "Distillation"].map((t) => ({ id: t, label: t })),
        rule: { type: "values", table: { A: "Magnetic separation|Filtration|Evaporation", B: "Sieving|Hand picking|Decantation", C: "Filtration|Decantation|Sieving", D: "Magnetic separation|Sedimentation|Distillation" } },
      },
      hint: "Which part is attracted to a magnet? Which part dissolves?",
    },
    {
      n: 21, part: PQ, topic: "Heating",
      text: "A mixture of sugar and water is heated until dry. The sugar turns brown. What does this indicate?",
      options: ["Sugar evaporates", "Water reacts with sugar", "Sugar undergoes a physical change", "Sugar decomposes on strong heating"], key: "D",
      act: judge("Brown sugar", "Mark each sentence true or false.", ["Sugar evaporates", "Water reacts with sugar", "Sugar undergoes a physical change", "Sugar decomposes on strong heating"]),
      hint: "Can the brown sugar turn back into white sugar?",
    },
    {
      n: 22, part: PQ, topic: "Filtration",
      text: "Why is it difficult to separate alcohol and water using simple filtration?",
      options: ["Alcohol is heavier", "Both are soluble and form a homogeneous mixture", "Alcohol is solid at room temperature", "Alcohol floats and can be skimmed"], key: "B",
      act: judge("Alcohol and water", "Mark each sentence true or false.", ["Alcohol is heavier", "Both are soluble and form a homogeneous mixture", "Alcohol is solid at room temperature", "Alcohol floats and can be skimmed"]),
      hint: "A filter only stops solid bits.",
    },
    {
      n: 23, part: PQ, topic: "Evaporation",
      text: "Which of these separation methods involves changing the state of matter?",
      options: ["Sieving", "Filtration", "Evaporation", "Magnetic separation"], key: "C",
      act: sort("Does anything change state?", "Put each method in a box.", ["A liquid turns into a gas", "Nothing changes state"], ["Sieving", "Filtration", "Evaporation", "Magnetic separation"], 0),
      hint: "Solid, liquid and gas are the states of matter.",
    },
    {
      n: 24, part: PQ, topic: "Filtration",
      text: "A student tries to separate sand and salt using only filtration. What mistake will they encounter?",
      options: ["Sand will dissolve", "Salt will be filtered out", "Salt will pass through with water", "Sand will float"], key: "C",
      act: judge("Filter only", "Mark each one: will it happen?", ["Sand will dissolve", "Salt will be filtered out", "Salt will pass through with water", "Sand will float"], ["Will happen", "Will not"]),
      hint: "Filtration catches the sand. Where does the dissolved salt go?",
    },
    {
      n: 25, part: PQ, topic: "Mixtures",
      text: "Which of these mixtures cannot be separated by a magnet, by settling and pouring, or by simply evaporating the water?",
      options: ["Salt and iron", "Oil and water", "Milk and water", "Sugar and water"], key: "C",
      act: {
        type: "sort", title: "Find a method for each", task: "Put each mixture in the box of the way it can be separated.",
        bins: ["Pull out with a magnet", "Pour off the top layer", "No simple way", "Evaporate the water"],
        items: ["Salt and iron", "Oil and water", "Milk and water", "Sugar and water"].map((m, i) => ({ id: `m${i}`, label: m })), rule: { type: "where", item: "Milk and water" },
      },
      hint: "Once milk is mixed with water, can you see two parts?",
    },
  ],
});

/* ───────────── 3. Fun with magnets ───────────── */

const magnets = build({
  key: "mg",
  grade: 6,
  examId: "nso-class6-magnets",
  code: "NSO-G6-MAGNETS",
  title: "NSO Practice – Class 6: Fun with Magnets",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 6 NSO practice on magnets: magnetic materials, poles, attraction and repulsion, compasses, making and keeping magnets. 25 questions.",
  minutesPerQuestion: 2,
  questions: [
    {
      n: 1, part: PQ, topic: "Magnets in daily life",
      text: "Which of these situations shows magnetism being used in daily life indirectly?",
      options: ["A fridge door staying shut", "A mobile phone heating up", "A candle burning", "A plant growing toward sunlight"], key: "A",
      act: judge("Held by a magnet", "Mark each one: is something held in place by a magnet?", ["A fridge door staying shut", "A mobile phone heating up", "A candle burning", "A plant growing toward sunlight"], ["A magnet holds it", "No magnet holds it"]),
      hint: "There is a magnetic strip inside the rubber seal of a fridge door.",
    },
    {
      n: 2, part: PQ, topic: "Compass",
      text: "Why does a compass not work properly near a high-voltage power line?",
      options: ["Heat from the line disturbs the needle", "Magnetic field of electricity interferes with the compass", "The compass melts", "Electric field pulls the needle"], key: "B",
      act: judge("The wobbling needle", "Mark each sentence true or false.", ["Heat from the line disturbs the needle", "Magnetic field of electricity interferes with the compass", "The compass melts", "Electric field pulls the needle"]),
      hint: "A compass needle is a tiny magnet. What moves a magnet?",
    },
    {
      n: 3, part: PQ, topic: "Compass",
      text: "A student buries a magnet underground and tries to detect it. Which device might help and why?",
      options: ["Thermometer – detects heat", "Compass – detects magnetic influence", "Stethoscope – detects sound", "Measuring tape – detects size"], key: "B",
      act: sort("Which one can sense a magnet?", "Put each device in a box.", ["Reacts to a magnet", "Does not react to a magnet"], ["Thermometer – detects heat", "Compass – detects magnetic influence", "Stethoscope – detects sound", "Measuring tape – detects size"], 0),
      hint: "Its needle turns when a magnet is near.",
    },
    {
      n: 4, part: PQ, topic: "Making magnets",
      text: "Two identical iron nails are rubbed – one with a magnet and one with a stone. Only one attracts pins. Which conclusion is correct?",
      options: ["Stone turned it magnetic", "Iron nail naturally became a magnet", "Magnetized nail gained magnetic properties", "Both were always magnets"], key: "C",
      act: judge("Two nails", "Mark each conclusion true or false.", ["Stone turned it magnetic", "Iron nail naturally became a magnet", "Magnetized nail gained magnetic properties", "Both were always magnets"]),
      hint: "Only one nail picks up pins. Which one was rubbed with a magnet?",
    },
    {
      n: 5, part: PQ, topic: "Magnetic materials",
      text: "A student brings a magnet near several materials. Which reaction would confirm an object is magnetic?",
      options: ["Object glows slightly", "Object makes a sound", "Object jumps toward the magnet", "Object changes color"], key: "C",
      act: sort("What does a magnet do?", "Put each reaction in a box.", ["A magnet causes this", "A magnet does not cause this"], ["Object glows slightly", "Object makes a sound", "Object jumps toward the magnet", "Object changes color"], 0),
      hint: "Magnets pull.",
    },
    {
      n: 6, part: PQ, topic: "Poles",
      text: "If you bring the north pole of one magnet near the north pole of another, you will feel:",
      options: ["Strong attraction", "No change", "Repulsion", "Sudden heating"], key: "C",
      act: blank("Like poles", "Drop what you feel into the blank.", "North pole near north pole: you feel {x}.", ["Strong attraction", "No change", "Repulsion", "Sudden heating"]),
      hint: "Like poles and unlike poles behave differently.",
    },
    {
      n: 7, part: PQ, topic: "Poles",
      text: "What will happen if a bar magnet is freely suspended and a strong magnet is brought close from one side?",
      options: ["The bar magnet vanishes", "It spins toward the strong magnet", "It cools down", "It vibrates and breaks"], key: "B",
      act: judge("Hanging magnet", "Mark each one: will it happen?", ["The bar magnet vanishes", "It spins toward the strong magnet", "It cools down", "It vibrates and breaks"], ["Will happen", "Will not"]),
      hint: "A hanging magnet is free to turn.",
    },
    {
      n: 8, part: PQ, topic: "Magnetic materials",
      text: "Why can magnets pick up pins even through a plastic box?",
      options: ["Plastic increases magnetism", "Plastic is magnetic", "Magnetism can pass through non-magnetic materials", "Pins are sticky"], key: "C",
      act: judge("Through the box", "Mark each sentence true or false.", ["Plastic increases magnetism", "Plastic is magnetic", "Magnetism can pass through non-magnetic materials", "Pins are sticky"]),
      hint: "Is plastic attracted to a magnet?",
    },
    {
      n: 9, part: PQ, topic: "Permanent magnets",
      text: "Which of these properties proves an object is a permanent magnet?",
      options: ["It rusts in water", "It attracts iron always without needing rubbing", "It floats in air", "It produces light"], key: "B",
      act: judge("A sign of a magnet?", "Mark each one: does it show the object is a magnet?", ["It rusts in water", "It attracts iron always without needing rubbing", "It floats in air", "It produces light"], ["Shows a magnet", "Does not"]),
      hint: "Permanent means it keeps working on its own.",
    },
    {
      n: 10, part: PQ, topic: "Magnets in daily life",
      text: "Which of these does NOT normally have a magnet in it?",
      options: ["MRI machine", "Washing machine door", "Paper notebook", "Speaker"], key: "C",
      act: sort("Magnet inside?", "Put each thing in a box.", ["Usually has a magnet inside", "Usually has no magnet"], ["MRI machine", "Washing machine door", "Paper notebook", "Speaker"], 1),
      hint: "Three of these need magnets to work.",
    },
    {
      n: 11, part: PQ, topic: "Keeping magnets",
      text: "What is the most logical reason magnets are stored with keepers (soft iron bars)?",
      options: ["To make them heavier", "To reduce their magnetic power", "To protect them from breaking", "To preserve their magnetic strength"], key: "D",
      act: blank("Keepers", "Drop a reason into the blank.", "Magnets are stored with soft iron keepers {x}.", ["To make them heavier", "To reduce their magnetic power", "To protect them from breaking", "To preserve their magnetic strength"], ["to make them heavier", "to reduce their magnetic power", "to protect them from breaking", "to preserve their magnetic strength"]),
      hint: "Magnets slowly lose their power if they are kept loose.",
    },
    {
      n: 12, part: PQ, topic: "Compass",
      text: "If a compass needle wobbles near a power cable but stays still near a wooden stick, what can be inferred?",
      options: ["Wood is magnetic", "Compass is broken", "Magnetic field exists near the power cable", "Compass attracts wood"], key: "C",
      act: judge("Cable and stick", "Mark each sentence true or false.", ["Wood is magnetic", "Compass is broken", "Magnetic field exists near the power cable", "Compass attracts wood"]),
      hint: "The compass works: it stays still by the stick.",
    },
    {
      n: 13, part: PQ, topic: "Magnetic field",
      text: "When iron filings are sprinkled on a paper with a magnet under it, why do patterns form?",
      options: ["Iron filings are hot", "Magnetic field lines influence their arrangement", "Paper is magnetic", "Gravity pulls them in shape"], key: "B",
      act: judge("Iron filing patterns", "Mark each sentence true or false.", ["Iron filings are hot", "Magnetic field lines influence their arrangement", "Paper is magnetic", "Gravity pulls them in shape"]),
      hint: "The pattern is the shape of the magnet's pull.",
    },
    {
      n: 14, part: PQ, topic: "Magnets in daily life",
      text: "Which situation shows magnetism being used without the user directly handling a magnet?",
      options: ["Lifting a fridge magnet", "Closing a refrigerator door", "Sticking magnets to a whiteboard", "Storing magnets in a box"], key: "B",
      act: sort("Hands on the magnet?", "Put each one in a box.", ["You hold the magnet", "The magnet is hidden inside"], ["Lifting a fridge magnet", "Closing a refrigerator door", "Sticking magnets to a whiteboard", "Storing magnets in a box"], 1),
      hint: "Where is the magnet in a fridge door?",
    },
    {
      n: 15, part: PQ, topic: "Poles",
      text: "Why do iron nails stick more strongly to the ends of a bar magnet?",
      options: ["Ends are sharper", "Ends have stronger gravitational pull", "Magnetic strength is concentrated at the poles", "Center repels nails"], key: "C",
      act: blank("The ends", "Drop a reason into the blank.", "Nails stick most at the ends because {x}.", ["Ends are sharper", "Ends have stronger gravitational pull", "Magnetic strength is concentrated at the poles", "Center repels nails"]),
      hint: "What are the ends of a magnet called?",
    },
    {
      n: 16, part: PQ, topic: "Magnetic materials",
      text: "A student finds that some coins are attracted to a magnet, and others are not. Why?",
      options: ["All coins are magnetic", "All coins are non-magnetic", "Only coins with a magnetic metal, such as iron, are attracted", "All coins have plastic"], key: "C",
      act: judge("Coins and a magnet", "Mark each sentence true or false.", ["All coins are magnetic", "All coins are non-magnetic", "Only coins with a magnetic metal, such as iron, are attracted", "All coins have plastic"]),
      hint: "Some coins stick and some do not, so 'all' cannot be right.",
    },
    {
      n: 17, part: PQ, topic: "Making magnets",
      text: "What happens when you continuously rub a magnet on an iron nail in the same direction?",
      options: ["Nail becomes electric", "Nail gains magnetic properties", "Nail melts", "Magnet loses all power"], key: "B",
      act: judge("Rub, rub, rub", "Mark each one: will it happen?", ["Nail becomes electric", "Nail gains magnetic properties", "Nail melts", "Magnet loses all power"], ["Will happen", "Will not"]),
      hint: "This is one way to make a magnet.",
    },
    {
      n: 18, part: PQ, topic: "Poles",
      text: "Which part of a horseshoe magnet is the strongest?",
      options: ["The middle", "The handle", "The ends (poles)", "The curved part"], key: "C",
      act: blank("Strongest part", "Drop a part into the blank.", "Most iron filings stick to {x} of a horseshoe magnet.", ["The middle", "The handle", "The ends (poles)", "The curved part"], ["the middle", "the handle", "the ends (poles)", "the curved part"]),
      hint: "A horseshoe magnet is a bar magnet bent round.",
    },
    {
      n: 19, part: PQ, topic: "Keeping magnets",
      text: "If a bar magnet is dropped many times, it might lose magnetism. Why?",
      options: ["It gets rusty", "It vibrates and disturbs magnetic domains", "It becomes smoother", "It absorbs heat"], key: "B",
      act: judge("Dropped magnet", "Mark each sentence true or false.", ["It gets rusty", "It vibrates and disturbs magnetic domains", "It becomes smoother", "It absorbs heat"]),
      hint: "A magnet is made of tiny lined-up magnets inside.",
    },
    {
      n: 20, part: PQ, topic: "Poles",
      text: "A piece of metal attracts a pin and also repels another similar piece. What does this prove?",
      options: ["It’s a conductor", "It’s a magnet", "It’s a piece of plastic", "It is non-metallic"], key: "B",
      act: judge("Pull and push", "Mark each one: does it fit what the metal does?", ["It’s a conductor", "It’s a magnet", "It’s a piece of plastic", "It is non-metallic"], ["Fits", "Does not fit"]),
      hint: "Only a magnet can push another magnet away.",
    },
    {
      n: 21, part: PQ, topic: "Earth as a magnet",
      text: "Why do we not feel the magnetic field of the Earth in everyday life?",
      options: ["It is blocked by the Sun", "It’s extremely weak compared to man-made magnets", "It only affects animals", "It works only at night"], key: "B",
      act: judge("Earth's magnet", "Mark each sentence true or false.", ["It is blocked by the Sun", "It’s extremely weak compared to man-made magnets", "It only affects animals", "It works only at night"]),
      hint: "It is strong enough to turn a light compass needle, but not much more.",
    },
    {
      n: 22, part: PQ, topic: "Poles",
      text: "A magnet is broken in half. When two ends of the pieces are brought together, they repel each other. What can you conclude?",
      options: ["North pole was lost", "Both pieces have similar poles facing each other", "One piece is no longer magnetic", "Poles no longer exist"], key: "B",
      act: judge("Broken magnet", "Mark each sentence true or false.", ["North pole was lost", "Both pieces have similar poles facing each other", "One piece is no longer magnetic", "Poles no longer exist"]),
      hint: "Which poles push each other away?",
    },
    {
      n: 23, part: PQ, topic: "Magnets in daily life",
      text: "What would happen if a powerful magnet is placed near an old television screen?",
      options: ["Screen might show distorted colors", "Screen glows brighter", "TV turns off", "Nothing changes"], key: "A",
      act: judge("Magnet near an old TV", "Mark each one: can it happen?", ["Screen might show distorted colors", "Screen glows brighter", "TV turns off", "Nothing changes"], ["Can happen", "Will not"]),
      hint: "Old TVs aim a beam at the screen, and a magnet can bend the beam.",
    },
    {
      n: 24, part: PQ, topic: "Magnetic materials",
      text: "A student claims aluminum is magnetic. Which experiment can test this?",
      options: ["Try lifting aluminum foil with a magnet", "Heat aluminum and see changes", "Cut aluminum and check hardness", "Float aluminum in water"], key: "A",
      act: sort("Test the claim", "Put each experiment in a box.", ["Tests if it is magnetic", "Tests something else"], ["Try lifting aluminum foil with a magnet", "Heat aluminum and see changes", "Cut aluminum and check hardness", "Float aluminum in water"], 0),
      hint: "The test must use a magnet.",
    },
    {
      n: 25, part: PQ, topic: "Magnetic materials",
      text: "Why is it difficult to magnetize wood?",
      options: ["It is too hard", "It does not contain magnetic materials", "It melts quickly", "It repels all magnets"], key: "B",
      act: blank("Wood and magnets", "Drop a reason into the blank.", "Wood cannot be made into a magnet because {x}.", ["It is too hard", "It does not contain magnetic materials", "It melts quickly", "It repels all magnets"], ["it is too hard", "it does not contain magnetic materials", "it melts quickly", "it repels all magnets"]),
      hint: "Only some materials can become magnets.",
    },
  ],
});

/* ───────────── 4. Sorting materials, set 2 (with pictures) ───────────── */

const LIGHT = ["Transparent (see clearly through)", "Translucent (see partly through)", "Opaque (cannot see through)"];

const set2 = build({
  key: "s2",
  grade: 6,
  examId: "nso-class6-sorting-materials-2",
  code: "NSO-G6-SORTING-2",
  title: "NSO Practice – Class 6: Sorting Materials (Set 2)",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 6 NSO practice on sorting materials with Venn diagrams, graphs and pictures: transparency, solubility, magnetism, floating and conduction. 20 questions.",
  minutesPerQuestion: 2,
  questions: [
    {
      n: 1, part: PQ, topic: "Venn diagram", media: "nso6/q01_venn",
      text: "Three materials (Metal, Magnetic and conducts electricity) are placed in a Venn diagram below. What is a common property of the materials in the intersection area?",
      options: ["All are non-metals", "All are magnetic insulators", "All are magnetic conductors", "All are insulators"], key: "C",
      act: judge("The middle of the diagram", "Mark each sentence true or false for the materials in the middle, where all three circles meet.", ["All are non-metals", "All are magnetic insulators", "All are magnetic conductors", "All are insulators"]),
      hint: "The middle is inside all three circles at once.",
    },
    {
      n: 2, part: PQ, topic: "Density", media: "nso6/q02_graph",
      text: "The graph below shows the density of four materials. Which material will float on water?",
      options: ["Iron", "Plastic", "Water", "Wood"], key: "D",
      act: sort("Float or sink?", "Use the graph: a material floats if its bar is lower than water's. Put each one in a box.", ["Floats on water", "Sinks in water", "It is the water"], ["Iron", "Plastic", "Water", "Wood"], 0),
      hint: "Compare each bar with the water bar.",
    },
    {
      n: 3, part: PQ, topic: "Transparency",
      text: "Which material shown in the image allows light to pass partially?",
      options: ["Glass", "Wood", "Frosted Glass", "Metal"], key: "C",
      act: { type: "sort", title: "How much light gets through?", task: "Put each material in a box.", bins: LIGHT, items: picItems("nso6/q03", ["Glass", "Wood", "Frosted Glass", "Metal"]), rule: { type: "inBin", bin: 1 } },
      hint: "Bathroom windows are often made of it.",
    },
    {
      n: 4, part: PQ, topic: "Sorting",
      text: "Which of the following is not a basis for sorting materials?",
      options: ["Transparency", "Hardness", "Owner's name", "Solubility"], key: "C",
      act: sort("Property or not?", "Put each one in a box.", ["A property of the material", "Not a property of the material"], ["Transparency", "Hardness", "Owner's name", "Solubility"], 1),
      hint: "Would the material change if someone else owned it?",
    },
    {
      n: 5, part: PQ, topic: "Sorting",
      text: "Why do we group materials?",
      options: ["To make them costlier", "To reduce the number of materials", "To study their properties easily", "To destroy waste"], key: "C",
      act: judge("Why group?", "Mark each one: is it a reason to group materials?", ["To make them costlier", "To reduce the number of materials", "To study their properties easily", "To destroy waste"], ["A reason", "Not a reason"]),
      hint: "Think of how a library groups its books.",
    },
    {
      n: 6, part: PQ, topic: "Venn diagram", media: "nso6/q06_venn",
      text: "Which of these materials can be X?",
      options: ["Chalk", "Copper", "Salt", "Wood"], key: "C",
      act: {
        type: "venn", title: "Place each material", task: "Answer yes or no for each circle. X is where both circles meet.", mode: "items",
        sets: [{ id: "sol", label: "Soluble in water" }, { id: "tr", label: "Transparent" }], letters: { "sol+tr": "X" },
        items: [{ label: "Chalk", opt: "A" }, { label: "Copper", opt: "B" }, { label: "Salt", opt: "C" }, { label: "Wood", opt: "D" }], target: "sol+tr",
      },
      hint: "X must dissolve in water and let light through.",
    },
    {
      n: 7, part: PQ, topic: "Solubility", media: "nso6/q07_graph",
      text: "A graph shows solubility of substances in water. Which is a correct observation?",
      options: ["Salt is insoluble", "Oil is denser than water", "Oil is immiscible in water", "Water is heavier than salt"], key: "C",
      act: judge("Read the graph", "Mark each sentence true or false.", ["Salt is insoluble", "Oil is denser than water", "Oil is immiscible in water", "Water is heavier than salt"]),
      hint: "Which bar is tall and which is short?",
    },
    {
      n: 8, part: PQ, topic: "Metals",
      text: "Which of the following is a property of metals?",
      options: ["Float in water", "Transparent", "Conduct electricity", "Non-magnetic"], key: "C",
      act: sort("True for metals?", "Put each one in a box.", ["True for metals", "Not true for metals"], ["Float in water", "Transparent", "Conduct electricity", "Non-magnetic"], 0),
      hint: "What are electric wires made of?",
    },
    {
      n: 9, part: PQ, topic: "Solubility",
      text: "Which property helps in separating tea leaves from tea?",
      options: ["Transparency", "Magnetic property", "Filtration", "Insolubility"], key: "D",
      act: clues("Tea leaves", "Tick every clue that fits each word.", ["It is a property of a material", "It is why a strainer can hold back the leaves"], ["Transparency", "Magnetic property", "Filtration", "Insolubility"]),
      hint: "Filtration is a method. Why do the leaves stay as leaves in the tea?",
    },
    {
      n: 10, part: PQ, topic: "Transparency",
      text: "Which pair shows a transparent and an opaque material respectively?",
      options: ["Wood and Glass", "Glass and Wood", "Water and Air", "Plastic and Water"], key: "B",
      act: clues("In that order", "Tick every clue that fits each pair.", ["The first one is transparent", "The second one is opaque"], ["Wood and Glass", "Glass and Wood", "Water and Air", "Plastic and Water"]),
      hint: "Respectively means in the same order.",
    },
    {
      n: 11, part: PQ, topic: "Rusting",
      text: "Why is iron kept away from water in factories?",
      options: ["To reduce its transparency", "To prevent it from becoming magnetic", "To prevent rusting", "To increase weight"], key: "C",
      act: judge("Iron and water", "Mark each one: is it why iron is kept dry?", ["To reduce its transparency", "To prevent it from becoming magnetic", "To prevent rusting", "To increase weight"], ["The reason", "Not the reason"]),
      hint: "What happens to a wet iron nail after a few days?",
    },
    {
      n: 12, part: PQ, topic: "Transparency",
      text: "Identify the translucent material from the image.",
      options: ["Brick", "Frosted plastic", "Paper sheet", "Clear glass"], key: "B",
      act: { type: "sort", title: "How much light gets through?", task: "Put each material in a box.", bins: LIGHT, items: picItems("nso6/q12", ["Brick", "Frosted plastic", "Paper sheet", "Clear glass"]), rule: { type: "inBin", bin: 1 } },
      hint: "Translucent lets some light through, but you cannot see clearly through it.",
    },
    {
      n: 13, part: PQ, topic: "Magnetic materials",
      text: "Which of these materials is non-magnetic?",
      options: ["Iron", "Nickel", "Plastic", "Cobalt"], key: "C",
      act: sort("Magnet test", "Put each material in a box.", ["Attracted to a magnet", "Not attracted to a magnet"], ["Iron", "Nickel", "Plastic", "Cobalt"], 1),
      hint: "Three of these are metals.",
    },
    {
      n: 14, part: PQ, topic: "Density",
      text: "If an object sinks in water, what does it imply?",
      options: ["It is magnetic", "It is lighter than water", "It is denser than water", "It is soluble in water"], key: "C",
      act: blank("Sinking", "Drop an ending into the blank.", "An object sinks in water because {x}.", ["It is magnetic", "It is lighter than water", "It is denser than water", "It is soluble in water"], ["it is magnetic", "it is lighter than water", "it is denser than water", "it is soluble in water"]),
      hint: "Things lighter than water for their size float.",
    },
    {
      n: 15, part: PQ, topic: "Floating", media: "nso6/q15_graph",
      text: "Which material is most likely wood?",
      options: ["A", "B", "C", "D"], key: "A",
      act: clues("Read the graph", "Wood floats on water. Tick the clue for each material whose bar shows it.", ["Its bar reaches “Floats”"], ["Material A", "Material B", "Material C", "Material D"]),
      hint: "Wood floats.",
    },
    {
      n: 16, part: PQ, topic: "Venn diagram", media: "nso6/q16_venn",
      text: "What can be said about “X”?",
      options: ["Magnetic but opaque", "Non-magnetic and opaque", "Transparent and magnetic", "Transparent but non-magnetic"], key: "B",
      act: judge("Outside both circles", "X is outside both circles. Mark each sentence true or false for X.", ["Magnetic but opaque", "Non-magnetic and opaque", "Transparent and magnetic", "Transparent but non-magnetic"]),
      hint: "Outside a circle means it does not have that property.",
    },
    {
      n: 17, part: PQ, topic: "Conductors",
      text: "Which pair will both conduct electricity?",
      options: ["Rubber and Plastic", "Copper and Iron", "Wood and Glass", "Air and Water"], key: "B",
      act: clues("Both conduct", "Tick every clue that fits each pair.", ["The first one conducts electricity", "The second one conducts electricity"], ["Rubber and Plastic", "Copper and Iron", "Wood and Glass", "Air and Water"]),
      hint: "Metals conduct electricity.",
    },
    {
      n: 18, part: PQ, topic: "Transparency",
      text: "Which of these is not a translucent material?",
      options: ["Butter paper", "Clean water", "Oiled paper", "Frosted glass"], key: "B",
      act: { type: "sort", title: "How much light gets through?", task: "Put each material in a box.", bins: LIGHT, items: items(["Butter paper", "Clean water", "Oiled paper", "Frosted glass"]), rule: { type: "odd" } },
      hint: "You can see a coin clearly at the bottom of a glass of clean water.",
    },
    {
      n: 19, part: PQ, topic: "Solubility",
      text: "Which image shows a soluble material?",
      options: ["Sugar in water", "Sand in water", "Oil in water", "Chalk in water"], key: "A",
      act: { type: "sort", title: "Dissolved or not?", task: "Look at each beaker. Put it in a box.", bins: ["Dissolved in the water", "Not dissolved"], items: picItems("nso6/q19", ["Sugar in water", "Sand in water", "Oil in water", "Chalk in water"]), rule: { type: "inBin", bin: 0 } },
      hint: "In which beaker can you no longer see the solid as a layer or lumps?",
    },
    {
      n: 20, part: PQ, topic: "Solubility",
      text: "Which of these combinations is sorted based on solubility?",
      options: ["Copper, Iron, Aluminium", "Salt, Sugar, Sand", "Glass, Plastic, Paper", "Brick, Tile, Cement"], key: "B",
      act: judge("Sorted how?", "Mark each group: is it sorted by whether things dissolve in water?", ["Copper, Iron, Aluminium", "Salt, Sugar, Sand", "Glass, Plastic, Paper", "Brick, Tile, Cement"], ["Sorted by solubility", "Not by solubility"]),
      hint: "Which group has things you would stir into water?",
    },
  ],
});

/* ───────────── 5. Components of food ───────────── */

const food = build({
  key: "cf",
  grade: 6,
  examId: "nso-class6-components-of-food",
  code: "NSO-G6-FOOD",
  title: "NSO Practice – Class 6: Components of Food",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 6 NSO practice on nutrients, deficiency diseases, food tests and a balanced diet. 25 questions.",
  minutesPerQuestion: 2,
  questions: [
    {
      n: 1, part: PQ, topic: "Minerals and vitamins",
      text: "A patient suffering from frequent bone fractures is advised exposure to sunlight along with a diet of dairy and green leafy vegetables. Which nutrient absorption is indirectly being supported here?",
      options: ["Iron", "Calcium", "Vitamin D", "Proteins"], key: "B",
      act: blank("Sunlight and bones", "Drop a nutrient into the blank.", "Sunlight helps the skin make vitamin D, which helps the body absorb {x} for strong bones.", ["Iron", "Calcium", "Vitamin D", "Proteins"]),
      hint: "Which nutrient do milk and green leafy vegetables give the bones?",
    },
    {
      n: 2, part: PQ, topic: "Proteins",
      text: "A food packet shows high protein but zero fat and low carbohydrates. For which person would this be the most suitable?",
      options: ["A person with iron deficiency", "An athlete building muscles", "A person with night blindness", "A person needing quick energy"], key: "B",
      act: clues("Who needs it?", "Tick the clue for each person it fits.", ["Needs extra protein to build the body"], ["A person with iron deficiency", "An athlete building muscles", "A person with night blindness", "A person needing quick energy"]),
      hint: "Proteins are body-building foods.",
    },
    {
      n: 3, part: PQ, topic: "Deficiency diseases",
      text: "A child avoids fruits and vegetables, and often has bleeding gums. Which is the most indirect link between their food and the disease?",
      options: ["High fat, leading to tooth decay", "Low fibre, leading to bleeding gums", "Vitamin C deficiency, causing scurvy", "Less calcium, weakening enamel"], key: "C",
      act: judge("Bleeding gums", "Mark each one: does it explain bleeding gums?", ["High fat, leading to tooth decay", "Low fibre, leading to bleeding gums", "Vitamin C deficiency, causing scurvy", "Less calcium, weakening enamel"], ["Explains it", "Does not"]),
      hint: "Citrus fruits like oranges and lemons protect the gums.",
    },
    {
      n: 4, part: PQ, topic: "Minerals",
      text: "A new plant-based capsule claims to cure anaemia. Which mineral is most likely a key ingredient?",
      options: ["Iodine", "Zinc", "Iron", "Magnesium"], key: "C",
      act: sort("What does each mineral do?", "Put each mineral in a box.", ["Needed to make blood", "Has another main job"], ["Iodine", "Zinc", "Iron", "Magnesium"], 0),
      hint: "Anaemia means too little haemoglobin in the blood.",
    },
    {
      n: 5, part: PQ, topic: "Vitamins",
      text: "Why would boiling spinach reduce its ability to fight disease, despite it remaining green and tasty?",
      options: ["It loses roughage", "Water evaporates", "Vitamins are heat-sensitive", "Iron is washed out"], key: "C",
      act: blank("Boiled spinach", "Drop a reason into the blank.", "Boiled spinach fights disease less well because {x}.", ["It loses roughage", "Water evaporates", "Vitamins are heat-sensitive", "Iron is washed out"], ["it loses roughage", "water evaporates", "vitamins are heat-sensitive", "iron is washed out"]),
      hint: "Which nutrients protect us from disease?",
    },
    {
      n: 6, part: PQ, topic: "Balanced diet",
      text: "A diet plan focuses only on energy-giving foods. Which of the following health problems is most likely to appear first?",
      options: ["Obesity", "Weak bones", "Muscle cramps", "Poor vision"], key: "A",
      act: judge("Only energy food", "Mark each problem: is it caused by too much energy-giving food?", ["Obesity", "Weak bones", "Muscle cramps", "Poor vision"], ["Too much energy food", "Something else"]),
      hint: "Extra energy that is not used is stored as fat.",
    },
    {
      n: 7, part: PQ, topic: "Balanced diet",
      text: "Which statement indirectly highlights why balanced diets vary by person?",
      options: ["Everyone likes different food", "Nutritional needs depend on age, activity, and gender", "Carbohydrates are necessary for everyone", "Some foods are expensive"], key: "B",
      act: judge("Different plates", "Mark each one: does it explain why people need different diets?", ["Everyone likes different food", "Nutritional needs depend on age, activity, and gender", "Carbohydrates are necessary for everyone", "Some foods are expensive"], ["Explains it", "Does not"]),
      hint: "A baby and a farmer need different amounts of food.",
    },
    {
      n: 8, part: PQ, topic: "Vitamins",
      text: "Which change in cooking method would best retain water-soluble vitamins like Vitamin B and C?",
      options: ["Deep frying", "Boiling and discarding the water", "Steaming", "Roasting"], key: "C",
      act: sort("Keep the vitamins", "Put each cooking method in a box.", ["Keeps most vitamins", "Loses many vitamins"], ["Deep frying", "Boiling and discarding the water", "Steaming", "Roasting"], 0),
      hint: "Water-soluble vitamins go into the cooking water, and strong heat destroys them.",
    },
    {
      n: 9, part: PQ, topic: "Food tests",
      text: "Two students test for starch in boiled rice using iodine. One student adds iodine before boiling and the other after boiling. Who is more likely to get the correct result and why?",
      options: ["First, because heat makes starch visible", "Second, because the blue-black colour fades when it is heated", "First, as boiling removes impurities", "Both, as heat makes no difference"], key: "B",
      act: judge("Before or after?", "Mark each answer right or wrong.", ["First, because heat makes starch visible", "Second, because the blue-black colour fades when it is heated", "First, as boiling removes impurities", "Both, as heat makes no difference"], ["Right", "Wrong"]),
      hint: "Think about what heat does to the blue-black colour.",
    },
    {
      n: 10, part: PQ, topic: "Minerals",
      text: "If a person gets tired easily and has poor concentration despite eating enough food, which food component might be low?",
      options: ["Fat", "Carbohydrate", "Protein", "Iron"], key: "D",
      act: clues("Tired but well fed", "Tick every clue that fits each component.", ["Can be low even when you eat enough food", "Lack of it makes the blood carry less oxygen"], ["Fat", "Carbohydrate", "Protein", "Iron"]),
      hint: "Enough food gives enough energy. Something in the blood is missing.",
    },
    {
      n: 11, part: PQ, topic: "Balanced diet",
      text: "Why might drinking only fruit juices for a long time lead to health issues despite vitamins being present?",
      options: ["Excess sugar causes fever", "Lack of proteins and fats", "Fibre causes problems", "Juices increase blood pressure"], key: "B",
      act: judge("Juice only", "Mark each sentence true or false.", ["Excess sugar causes fever", "Lack of proteins and fats", "Fibre causes problems", "Juices increase blood pressure"]),
      hint: "What does a balanced diet have that juice does not?",
    },
    {
      n: 12, part: PQ, topic: "Deficiency diseases",
      text: "A food label reads: \"Fortified with iodine.\" This is most likely to help prevent:",
      options: ["Weak eyesight", "Rickets", "Goitre", "Scurvy"], key: "C",
      act: blank("Iodised salt", "Drop a disease into the blank.", "Iodine in salt helps prevent {x}.", ["Weak eyesight", "Rickets", "Goitre", "Scurvy"]),
      hint: "Lack of iodine makes the neck swell.",
    },
    {
      n: 13, part: PQ, topic: "Food tests",
      text: "In a lab test, a food sample turns violet when two solutions are added. What can be inferred indirectly?",
      options: ["It is rich in starch", "It contains vitamins", "It contains proteins", "It is acidic"], key: "C",
      act: clues("The violet colour", "Tick every clue that fits each result.", ["Tested with copper sulphate and caustic soda", "Shows up as a violet colour"], ["It is rich in starch", "It contains vitamins", "It contains proteins", "It is acidic"]),
      hint: "Starch turns iodine blue-black. Which test uses two solutions?",
    },
    {
      n: 14, part: PQ, topic: "Minerals and vitamins",
      text: "A person regularly eats iron-rich food but still suffers from anaemia. What could be a possible indirect reason?",
      options: ["Vitamin D deficiency", "Low protein intake", "Vitamin C deficiency", "Overeating fat"], key: "C",
      act: judge("Iron that is not used", "Mark each one: does it stop the body taking in iron?", ["Vitamin D deficiency", "Low protein intake", "Vitamin C deficiency", "Overeating fat"], ["Stops iron being taken in", "Does not"]),
      hint: "A squeeze of lemon helps the body take in iron.",
    },
    {
      n: 15, part: PQ, topic: "Deficiency diseases",
      text: "Which pair shows a correct match of nutrient deficiency and symptom indirectly caused?",
      options: ["Iodine - scurvy", "Protein - muscle pain", "Vitamin A - night blindness", "Iron - soft bones"], key: "C",
      act: judge("Check each match", "Mark each deficiency and symptom as a right or a wrong match.", ["Iodine - scurvy", "Protein - muscle pain", "Vitamin A - night blindness", "Iron - soft bones"], ["Right match", "Wrong match"]),
      hint: "Carrots are said to help you see in the dark.",
    },
    {
      n: 16, part: PQ, topic: "Balanced diet",
      text: "A student eats fast food daily and skips meals. Despite being overweight, he shows signs of fatigue and poor immunity. What does this indicate?",
      options: ["Overeating carbohydrates leads to low energy", "Lack of balance in diet, especially missing protective foods", "Fatty foods increase immunity", "He needs more water only"], key: "B",
      act: judge("Fast food every day", "Mark each sentence true or false.", ["Overeating carbohydrates leads to low energy", "Lack of balance in diet, especially missing protective foods", "Fatty foods increase immunity", "He needs more water only"]),
      hint: "Vitamins and minerals are called protective foods.",
    },
    {
      n: 17, part: PQ, topic: "Food tests",
      text: "Which method can be used to identify the presence of starch in potato chips?",
      options: ["Mix with water and observe", "Burn it and smell", "Add iodine solution and check for blue-black color", "Add copper sulphate and caustic soda"], key: "C",
      act: sort("Starch test", "Put each method in a box.", ["Tests for starch", "Does not test for starch"], ["Mix with water and observe", "Burn it and smell", "Add iodine solution and check for blue-black color", "Add copper sulphate and caustic soda"], 0),
      hint: "Copper sulphate and caustic soda test for something else.",
    },
    {
      n: 18, part: PQ, topic: "Proteins",
      text: "A person on a strict fruit-only diet for a month has brittle nails and dull skin. Which key nutrient is likely missing?",
      options: ["Carbohydrates", "Proteins", "Vitamins", "Water"], key: "B",
      act: clues("Fruit only", "Tick every clue that fits each nutrient.", ["Builds nails, hair and skin", "Fruits give very little of it"], ["Carbohydrates", "Proteins", "Vitamins", "Water"]),
      hint: "Fruits are full of vitamins and water.",
    },
    {
      n: 19, part: PQ, topic: "Proteins",
      text: "Why is a mixture of pulses and rice considered a better meal than either alone?",
      options: ["Pulses are tastier with rice", "They are easy to cook", "They form a complete protein when combined", "Both are carbohydrates"], key: "C",
      act: judge("Dal and rice", "Mark each sentence: is it why the meal is better for the body?", ["Pulses are tastier with rice", "They are easy to cook", "They form a complete protein when combined", "Both are carbohydrates"], ["Better for the body", "Not the reason"]),
      hint: "Pulses are rich in protein.",
    },
    {
      n: 20, part: PQ, topic: "Roughage",
      text: "What is the indirect effect of eating too little roughage in a diet?",
      options: ["Weak bones", "Constipation", "Bleeding gums", "Fatigue"], key: "B",
      act: blank("Roughage", "Drop an effect into the blank.", "Too little roughage in food causes {x}.", ["Weak bones", "Constipation", "Bleeding gums", "Fatigue"]),
      hint: "Roughage helps food move through the body.",
    },
    {
      n: 21, part: PQ, topic: "Nutrients",
      text: "Refer to the given groups (i) - (iii). Each group contains an odd member. Identify the odd member in each group and select the correct option.\n(i) Calcium, Potassium, Iodine, Sodium\n(ii) Vitamin A, Vitamin B, Vitamin D, Vitamin E\n(iii) Oil, Tofu, Butter, Ghee",
      options: ["Calcium, Vitamin D, Butter", "Iodine, Vitamin B, Tofu", "Sodium, Vitamin E, Oil", "Potassium, Vitamin A, Ghee"], key: "B",
      act: {
        type: "circle", title: "Circle the odd one", task: "Circle the odd one in each group.",
        groups: [
          { id: "i", label: "(i)", words: ["Calcium", "Potassium", "Iodine", "Sodium"] },
          { id: "ii", label: "(ii)", words: ["Vitamin A", "Vitamin B", "Vitamin D", "Vitamin E"] },
          { id: "iii", label: "(iii)", words: ["Oil", "Tofu", "Butter", "Ghee"] },
        ],
        rule: { type: "set", table: { A: "Calcium|Vitamin D|Butter", B: "Iodine|Vitamin B|Tofu", C: "Sodium|Vitamin E|Oil", D: "Potassium|Vitamin A|Ghee" } },
      },
      hint: "(ii): which vitamin dissolves in water? (iii): which one is not a fat?",
    },
    {
      n: 22, part: PQ, topic: "Vitamins",
      text: "A school dietitian notices that many children have dry eyes and dull skin. What food item should be added to their midday meals?",
      options: ["Rice", "Ghee", "Carrots", "Pulses"], key: "C",
      act: judge("Dry eyes and dull skin", "Mark each food: is it the best fix?", ["Rice", "Ghee", "Carrots", "Pulses"], ["Best fix", "Not the best"]),
      hint: "Dry eyes come from too little vitamin A.",
    },
    {
      n: 23, part: PQ, topic: "Deficiency diseases",
      text: "A child with bow-shaped legs is prescribed cod liver oil and dairy. Which deficiency is this targeting?",
      options: ["Vitamin B", "Vitamin C", "Vitamin D", "Iron"], key: "C",
      act: blank("Bow legs", "Drop a nutrient into the blank.", "Soft, bent leg bones come from too little {x}.", ["Vitamin B", "Vitamin C", "Vitamin D", "Iron"]),
      hint: "This disease is called rickets.",
    },
    {
      n: 24, part: PQ, topic: "Balanced diet",
      text: "Which combination ensures both energy and immunity in a meal?",
      options: ["Rice + oil", "Butter + bread", "Dal + vegetables", "Pickle + curd"], key: "C",
      act: clues("Energy and protection", "Tick every clue that fits each meal.", ["Gives energy", "Gives plenty of vitamins and minerals"], ["Rice + oil", "Butter + bread", "Dal + vegetables", "Pickle + curd"]),
      hint: "Vegetables are protective foods.",
    },
    {
      n: 25, part: PQ, topic: "Minerals",
      text: "A person consumes enough food but feels weak and dizzy. Blood tests show low haemoglobin. What could improve their condition?",
      options: ["Drinking fruit juice only", "Eating fried food", "Eating more green leafy vegetables", "Avoiding milk"], key: "C",
      act: sort("Raise the haemoglobin", "Put each one in a box.", ["Adds iron to the blood", "Does not help"], ["Drinking fruit juice only", "Eating fried food", "Eating more green leafy vegetables", "Avoiding milk"], 0),
      hint: "Haemoglobin needs iron.",
    },
  ],
});

export const NSO6_PAPERS = [sorting, sepa, magnets, set2, food];
export const NSO6_QUESTIONS: Question[] = NSO6_PAPERS.flatMap((p) => p.questions);
export const NSO6_EXAMS: Exam[] = NSO6_PAPERS.map((p) => p.exam);
