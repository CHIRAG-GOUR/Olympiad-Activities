import type { Question } from "@/types/question";
import type { Exam } from "@/types/exam";
import type { OptId } from "@/components/activities/nso-play/types";
import { build, items, picItems, picOpts, statements } from "@/data/nso2";

/**
 * SOF National Science Olympiad (NSO) · Class 5 — three papers from the school's NSO pack.
 *
 *   1. NSO Practice – Class 5: Animals                 20 questions (Q16–20 Achievers)
 *   2. NSO Practice – Class 5: Reproduction in Plants  11 questions
 *   3. NSO Practice – Class 5: Logical Reasoning      5 questions (worked out; the sheet has no key)
 *
 * Wording and options are the printed ones. Neither came with a key; every answer below was
 * worked out from the question. The Reproduction worksheet printed Q4 twice (as Q4 and Q12),
 * so the repeat is left out.
 *
 * Pictures are crops of the Animals scan in /public/papers/nso5/.
 */

const PQ = "Practice Questions";
const HOTS = "Achievers Section (HOTS)";
const one = { A: "A", B: "B", C: "C", D: "A,B,C" } as Record<OptId, string>;
const GRAPH = "Refer to the given graph which shows changes in temperature at two places X and Y over the year.";

const animals = build({
  key: "an",
  grade: 5,
  examId: "nso-class5-animals",
  code: "NSO-G5-ANIMALS",
  title: "NSO Practice – Class 5: Animals",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 5 NSO practice on animals: habitats, eating habits, body coverings, breathing, movement, adaptations and migration. 15 questions and 5 Achievers questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: PQ, topic: "Breathing methods",
      text: "Baby of X breathes through its gills whereas adult X breathes through its lungs on land. X could be",
      options: ["Whale", "Crocodile", "Tortoise", "Frog"], key: "D",
      act: { type: "clues", title: "Check the clues", task: "Tick every clue that fits each animal.", quote: "My baby breathes through gills. As an adult I breathe through lungs on land.", clues: ["Baby breathes through gills", "Adult breathes through lungs on land"], rows: [{ opt: "A", label: "Whale" }, { opt: "B", label: "Crocodile" }, { opt: "C", label: "Tortoise" }, { opt: "D", label: "Frog" }] },
      hint: "Think of an animal whose babies are tadpoles.",
    },
    {
      n: 2, part: PQ, topic: "Adaptations",
      text: "Which of the following animals camouflages?",
      options: picOpts("nso5/q2", ["Scarlet kingsnake", "Chameleon", "Ant", "Viceroy butterfly"], ["Scarlet kingsnake", "Chameleon", "Ant", "Viceroy butterfly"]), key: "B",
      act: { type: "sort", title: "Who blends in?", task: "Camouflage means hiding by looking like the surroundings. Put each animal in a box.", bins: ["Blends into its surroundings", "Does not blend in"], items: picItems("nso5/q2", ["Scarlet kingsnake", "Chameleon", "Ant", "Viceroy butterfly"]), rule: { type: "inBin", bin: 0 } },
      hint: "One of these can change the colour of its skin.",
    },
    {
      n: 3, part: PQ, topic: "Body coverings",
      text: "Select the odd one out on the basis of body covering.",
      options: picOpts("nso5/q3", ["Snake", "Lizard", "Ant", "Fish"]), key: "C",
      act: { type: "sort", title: "What covers the body?", task: "Put each animal in a box.", bins: ["Covered with scales", "Not covered with scales"], items: picItems("nso5/q3", ["Snake", "Lizard", "Ant", "Fish"]), rule: { type: "odd" } },
      hint: "Three of these have small, hard plates on their skin.",
    },
    {
      n: 4, part: PQ, topic: "Movement in animals",
      text: "Select the incorrect match.",
      options: ["Snake – Slithering", "Lizard – Crawling", "Kangaroo – Running", "Sea turtle – Swimming"], key: "C",
      act: { type: "judge", title: "Check each match", task: "Mark each animal and its way of moving as a right or a wrong match.", labels: ["Right match", "Wrong match"], statements: statements(["Snake – Slithering", "Lizard – Crawling", "Kangaroo – Running", "Sea turtle – Swimming"]), rule: { type: "pickFalse" } },
      hint: "How does a kangaroo get around on its big back legs?",
    },
    {
      n: 5, part: PQ, topic: "Adaptations",
      text: "What are the adaptations for flight in birds?\n(i) Hollow bones to reduce body mass.\n(ii) Feathers covering their body.\n(iii) A streamlined body with large urinary bladder.\n(iv) Wings with powerful muscles.",
      options: ["(i) only", "(i), (ii) and (iii) only", "(i), (ii) and (iv) only", "(i), (ii), (iii) and (iv)"], key: "C",
      act: {
        type: "judge", title: "Built for flying?", task: "Mark each one true or false as a help for flying.", labels: ["True", "False"],
        statements: [
          { id: "i", text: "(i) Hollow bones to reduce body mass." },
          { id: "ii", text: "(ii) Feathers covering their body." },
          { id: "iii", text: "(iii) A streamlined body with large urinary bladder." },
          { id: "iv", text: "(iv) Wings with powerful muscles." },
        ],
        rule: { type: "falseSet", table: { A: "ii,iii,iv", B: "iv", C: "iii", D: "" } },
      },
      hint: "A flying bird must stay light. Would it carry a big bag of water?",
    },
    {
      n: 6, part: PQ, topic: "Breathing methods",
      text: "Refer to the given figures (Orca whale, Shark). Which one of these statements is correct regarding the way in which one of these animals is different from the other?",
      media: "nso5/q6_fig",
      options: ["One has to come to the water surface to breathe", "One needs oxygen to live", "The body of one is adapted for moving through the water", "One has a backbone"], key: "A",
      act: { type: "judge", title: "Only one, or both?", task: "For each sentence, decide if it is true for only one of the two animals, or for both.", labels: ["Only one", "Both"], statements: statements(["Comes to the water surface to breathe", "Needs oxygen to live", "Body is adapted for moving through the water", "Has a backbone"]), rule: { type: "pickTrue" } },
      hint: "An orca is a mammal. A shark is a fish.",
    },
    {
      n: 7, part: PQ, topic: "Eating habits",
      text: "_______ is a carnivore, it has sharp and pointed _______.",
      options: ["Cow, incisors", "Lion, incisors", "Tiger, canines", "Rabbit, canines"], key: "C",
      act: {
        type: "slots", variant: "sentence", title: "Fill the blanks", task: "Drop an animal and a kind of tooth into the blanks.",
        text: "{a} is a carnivore, it has sharp and pointed {t}.",
        slots: [{ id: "a", label: "animal" }, { id: "t", label: "teeth" }],
        tiles: ["Cow", "Lion", "Tiger", "Rabbit", "incisors", "canines"].map((t) => ({ id: t, label: t })),
        rule: { type: "values", table: { A: "Cow|incisors", B: "Lion|incisors", C: "Tiger|canines", D: "Rabbit|canines" } },
      },
      hint: "Incisors are the flat front teeth for biting. Which teeth tear meat?",
    },
    {
      n: 8, part: PQ, topic: "Migration among animals",
      text: "Which of the following is a destructive migratory insect?",
      options: ["Eel", "Locust", "Ant", "Kiwi"], key: "B",
      act: { type: "clues", title: "Check the clues", task: "Tick every clue that fits each animal.", clues: ["Is an insect", "Migrates in huge swarms", "Destroys crops"], rows: [{ opt: "A", label: "Eel" }, { opt: "B", label: "Locust" }, { opt: "C", label: "Ant" }, { opt: "D", label: "Kiwi" }] },
      hint: "An insect has six legs. An eel is a fish and a kiwi is a bird.",
    },
    {
      n: 9, part: PQ, topic: "Habitats",
      text: "Select the animal that is found in the similar habitat as the animal shown here.",
      media: "nso5/q9_fig",
      options: picOpts("nso5/q9", ["Penguin", "Camel", "Polar bear", "Deer"]), key: "B",
      act: { type: "sort", title: "Where does each one live?", task: "Think where the kangaroo rat lives. Then put each animal in its home.", bins: ["Hot desert", "Cold, icy land", "Grassland or forest"], items: picItems("nso5/q9", ["Penguin", "Camel", "Polar bear", "Deer"]), rule: { type: "inBin", bin: 0 } },
      hint: "The kangaroo rat hardly ever drinks water.",
    },
    {
      n: 10, part: PQ, topic: "Breathing methods",
      text: "Study the given Venn diagram carefully. Which alphabet represents tadpole?",
      options: ["R", "X", "Z", "Y"], key: "B",
      act: {
        type: "venn", mode: "region", subject: "Tadpole", title: "Place the tadpole", task: "Answer yes or no for each circle. The tadpole moves into its part of the diagram.",
        sets: [{ id: "skin", label: "Breathes through skin" }, { id: "lungs", label: "Breathes through lungs" }, { id: "gills", label: "Breathes through gills" }],
        letters: { skin: "Q", lungs: "P", gills: "R", "lungs+skin": "Y", "gills+skin": "X", "gills+lungs": "Z" },
      },
      hint: "A tadpole lives only in water. It has gills, and its thin skin takes in air too.",
    },
    {
      n: 11, part: PQ, topic: "Breathing methods",
      text: "Select the animal pair who have similar breathing mechanisms.",
      options: ["Bat : Fish", "Turtle : Lizard", "Butterfly : Mouse", "Earthworm : Cockroach"], key: "B",
      act: {
        type: "slots", variant: "pairs", title: "How does each one breathe?", task: "Drop a breathing part on every animal. Cards can be used again.",
        slots: [
          { id: "A1", row: "A", label: "Bat" }, { id: "A2", row: "A", label: "Fish" },
          { id: "B1", row: "B", label: "Turtle" }, { id: "B2", row: "B", label: "Lizard" },
          { id: "C1", row: "C", label: "Butterfly" }, { id: "C2", row: "C", label: "Mouse" },
          { id: "D1", row: "D", label: "Earthworm" }, { id: "D2", row: "D", label: "Cockroach" },
        ],
        tiles: ["Lungs", "Gills", "Spiracles", "Moist skin"].map((t) => ({ id: t, label: t })), reuse: true,
        rule: { type: "pairEqual" },
      },
      hint: "Insects breathe through tiny holes called spiracles.",
    },
    {
      n: 12, part: PQ, topic: "Habitats",
      text: "Select the incorrect statement regarding the animal shown in the given picture.",
      media: "nso5/q12_fig",
      options: ["It is an arboreal animal.", "It breathes through lungs.", "It has a body covering of spines.", "All of these"], key: "C",
      act: { type: "judge", title: "About this animal", task: "Mark each sentence true or false for the animal in the picture.", labels: ["True", "False"], statements: statements(["It is an arboreal animal.", "It breathes through lungs.", "It has a body covering of spines."]), rule: { type: "falseSet", table: one } },
      hint: "This is a sloth. Arboreal means it lives in trees. Look closely at its body covering.",
    },
    {
      n: 13, part: PQ, topic: "Eating habits",
      text: "Refer to the given Venn diagram (Amphibious animal, Carnivore) and identify X.",
      options: ["Butterfly", "Frog", "Toucan", "Dolphin"], key: "B",
      act: {
        type: "venn", mode: "items", title: "Place each animal", task: "Answer yes or no for each circle. Each animal moves into its part of the diagram.",
        sets: [{ id: "amphibious", label: "Amphibious animal" }, { id: "carnivore", label: "Carnivore" }],
        letters: { "amphibious+carnivore": "X" }, target: "amphibious+carnivore",
        items: [{ label: "Butterfly", opt: "A" }, { label: "Frog", opt: "B" }, { label: "Toucan", opt: "C" }, { label: "Dolphin", opt: "D" }],
      },
      hint: "An amphibious animal lives both in water and on land.",
    },
    {
      n: 14, part: PQ, topic: "Body coverings",
      text: "Refer to the given Venn diagram (Has wings, Has feathers) and select the incorrect option regarding X, Y and Z.",
      media: "nso5/q14_fig",
      options: ["Organism X can be bat and Z can be ostrich.", "Organism Y can be penguin and Z can be emu.", "There is no such organism as X.", "All of these"], key: "D",
      act: { type: "judge", title: "Check each option", task: "Read the diagram: Y has wings only, Z has feathers only, X has both. Mark each option correct or incorrect.", labels: ["Correct", "Incorrect"], statements: statements(["Organism X can be bat and Z can be ostrich.", "Organism Y can be penguin and Z can be emu.", "There is no such organism as X."]), rule: { type: "falseSet", table: one } },
      hint: "Does a bat have feathers? Does a penguin?",
    },
    {
      n: 15, part: PQ, topic: "Adaptations",
      text: "Match the columns and select the correct option from the given codes.\nColumn I: (a) Dragonfly, (b) Hedgehog, (c) Dolphin, (d) Swan\nColumn II: (i) Blow hole, (ii) Webbed feet, (iii) Four wings, (iv) Spines",
      options: ["(a)-(iv), (b)-(ii), (c)-(i), (d)-(iii)", "(a)-(iii), (b)-(i), (c)-(ii), (d)-(iv)", "(a)-(i), (b)-(iii), (c)-(ii), (d)-(iv)", "(a)-(iii), (b)-(iv), (c)-(i), (d)-(ii)"], key: "D",
      act: {
        type: "slots", variant: "match", title: "Match the columns", task: "Drop the right body part on each animal.",
        slots: [{ id: "a", label: "(a) Dragonfly" }, { id: "b", label: "(b) Hedgehog" }, { id: "c", label: "(c) Dolphin" }, { id: "d", label: "(d) Swan" }],
        tiles: [{ id: "i", label: "(i) Blow hole" }, { id: "ii", label: "(ii) Webbed feet" }, { id: "iii", label: "(iii) Four wings" }, { id: "iv", label: "(iv) Spines" }],
        rule: { type: "values", table: { A: "iv|ii|i|iii", B: "iii|i|ii|iv", C: "i|iii|ii|iv", D: "iii|iv|i|ii" } },
      },
      hint: "A dolphin breathes air through an opening on top of its head.",
    },
    {
      n: 16, part: HOTS, topic: "Breathing methods",
      text: "Study the given table. Which of these animals is prawn and earthworm respectively?",
      media: "nso5/q16_fig",
      options: ["Q and R", "R and P", "P and Q", "None of these"], key: "C",
      act: {
        type: "slots", variant: "match", title: "Find each animal in the table", task: "Read the ticks in each row. Drop the matching animal letter on prawn and on earthworm.",
        slots: [{ id: "prawn", label: "Prawn" }, { id: "worm", label: "Earthworm" }],
        tiles: ["P", "Q", "R"].map((t) => ({ id: t, label: `Animal ${t}` })),
        rule: { type: "values", table: { A: "Q|R", B: "R|P", C: "P|Q" } },
      },
      hint: "A prawn lives in water. An earthworm breathes through its moist skin.",
    },
    {
      n: 17, part: HOTS, topic: "Adaptations",
      text: `${GRAPH}\nThe animals found at place X should be having adaptations for _______.`,
      media: "nso5/graph_fig",
      options: ["Reduced sweating", "Thick layer of fur", "Ability to easily climb up and down trees", "Gills to breathe underwater"], key: "A",
      act: { type: "sort", title: "Living at place X", task: "Read how hot or cold place X gets. Then sort each body feature.", bins: ["Helps an animal live at X", "Does not help at X"], items: items(["Reduced sweating", "Thick layer of fur", "Ability to easily climb up and down trees", "Gills to breathe underwater"]), rule: { type: "inBin", bin: 0 } },
      hint: "Look at the dashed line for X: how hot does it get through the year?",
    },
    {
      n: 18, part: HOTS, topic: "Adaptations",
      text: `${GRAPH}\nThe animals living at Y should be having adaptations like _______.`,
      media: "nso5/graph_fig",
      options: ["Large sized ears", "Thick layer of fur", "Ability to breathe through moist skin", "None of these"], key: "B",
      act: { type: "sort", title: "Living at place Y", task: "Read how hot or cold place Y gets. Then sort each body feature.", bins: ["Helps an animal live at Y", "Does not help at Y"], items: items(["Large sized ears", "Thick layer of fur", "Ability to breathe through moist skin"]), rule: { type: "inBin", bin: 0 } },
      hint: "The solid line for Y goes below 0 °C for part of the year.",
    },
    {
      n: 19, part: HOTS, topic: "Habitats",
      text: `${GRAPH}\nSelect the option that correctly identifies the animals that may live at these places (X, Y).`,
      media: "nso5/graph_fig",
      options: ["X: Rattlesnake, Y: Scorpion", "X: Arctic hare, Y: Snowy owl", "X: Rattlesnake, Y: Walrus", "X: Penguin, Y: Camel"], key: "C",
      act: {
        type: "sort", title: "Who lives where?", task: "Put each animal at the place it could live.",
        bins: ["Lives at X", "Lives at Y"],
        items: ["Rattlesnake", "Scorpion", "Arctic hare", "Snowy owl", "Walrus", "Penguin", "Camel"].map((w) => ({ id: w, label: w })),
        rule: { type: "split", table: { A: "Rattlesnake|Scorpion", B: "Arctic hare|Snowy owl", C: "Rattlesnake|Walrus", D: "Penguin|Camel" } },
      },
      hint: "X is a hot desert. Y freezes in winter.",
    },
    {
      n: 20, part: HOTS, topic: "Migration among animals",
      text: "Animal X hatches from eggs at a place P and goes to Q to spend its life. When reproduction time comes, it goes back to P, lays eggs and then dies. Select the option that correctly identifies X, P and Q.",
      options: ["X: Penguin, P: South pole, Q: North pole", "X: Siberian crane, P: Western India, Q: Siberia", "X: Salmon, P: River, Q: Sea", "X: Arctic tern, P: North pole, Q: South pole"], key: "C",
      act: {
        type: "slots", variant: "sentence", title: "Tell the life story", task: "Drop an animal and two places into the story.",
        text: "{x} hatches from eggs in the {p} and goes to the {q} to spend its life. It comes back to lay eggs, and then dies.",
        slots: [{ id: "x", label: "X" }, { id: "p", label: "P" }, { id: "q", label: "Q" }],
        tiles: ["Penguin", "Siberian crane", "Salmon", "Arctic tern", "South pole", "North pole", "Western India", "Siberia", "River", "Sea"].map((t) => ({ id: t, label: t })),
        rule: { type: "values", table: { A: "Penguin|South pole|North pole", B: "Siberian crane|Western India|Siberia", C: "Salmon|River|Sea", D: "Arctic tern|North pole|South pole" } },
      },
      hint: "This fish is born in fresh water and grows up in salt water.",
    },
  ],
});

const RP = "Reproduction in Plants";

const reproduction = build({
  key: "rp",
  grade: 5,
  examId: "nso-class5-reproduction-plants",
  code: "NSO-G5-REPRO",
  title: "NSO Practice – Class 5: Reproduction in Plants",
  subtitle: "National Science Olympiad • Practice Worksheet",
  description: "Class 5 NSO worksheet on how plants reproduce: seeds, spores, vegetative propagation and seed dispersal. 11 questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: RP, topic: "Vegetative propagation",
      text: "Which of the following best describes the main advantage of vegetative propagation?",
      options: ["It helps plants grow faster in deserts", "It requires less water", "It produces identical copies of the parent plant", "It allows for the mixing of traits"], key: "C",
      act: { type: "judge", title: "New plants from old parts", task: "A new plant grows from a piece of the parent's stem, root or leaf. Mark each sentence true or false for it.", labels: ["True", "False"], statements: statements(["It helps plants grow faster in deserts", "It requires less water", "It produces identical copies of the parent plant", "It allows for the mixing of traits"]), rule: { type: "pickTrue" } },
      hint: "With no flowers or seeds, where do the new plant's features come from?",
    },
    {
      n: 2, part: RP, topic: "Germination",
      text: "A seed was planted upside down, yet the shoot still grew upward. What does this show?",
      options: ["Seeds need sunlight to germinate", "Seeds follow the direction of gravity", "Shoots respond to light and roots to gravity", "Seeds always grow toward water"], key: "C",
      act: { type: "judge", title: "Upside-down seed", task: "The shoot still grew up. Mark which sentence explains this.", labels: ["Explains it", "Does not"], statements: statements(["Seeds need sunlight to germinate", "Seeds follow the direction of gravity", "Shoots respond to light and roots to gravity", "Seeds always grow toward water"]), rule: { type: "pickTrue" } },
      hint: "Which way do roots always go? Which way do shoots always go?",
    },
    {
      n: 3, part: RP, topic: "Vegetative propagation",
      text: "A gardener used grafting to grow a rose plant with two different colored flowers. What type of reproduction is this?",
      options: ["Natural vegetative propagation", "Reproduction by seeds", "Artificial vegetative propagation", "Reproduction by spores"], key: "C",
      act: { type: "clues", title: "Check the clues", task: "Tick every clue that fits each kind of reproduction.", quote: "A gardener joined a stem from one rose plant onto another rose plant.", clues: ["Done by people", "Uses a part of the plant, not seeds or spores"], rows: [{ opt: "A", label: "Natural vegetative propagation" }, { opt: "B", label: "Reproduction by seeds" }, { opt: "C", label: "Artificial vegetative propagation" }, { opt: "D", label: "Reproduction by spores" }] },
      hint: "Grafting is done by gardeners with their hands and tools.",
    },
    {
      n: 4, part: RP, topic: "Seed dispersal",
      text: "Seeds of the lotus plant have a waterproof outer coat. What does this adaptation help with?",
      options: ["Dispersal by animals", "Protection from fire", "Germination in air", "Dispersal by water"], key: "D",
      act: { type: "sort", title: "A waterproof coat", task: "The lotus grows in ponds. Sort each job: does a waterproof seed coat help with it?", bins: ["A waterproof coat helps", "It does not help"], items: items(["Dispersal by animals", "Protection from fire", "Germination in air", "Dispersal by water"]), rule: { type: "inBin", bin: 0 } },
      hint: "A lotus seed falls into the pond it grew in.",
    },
    {
      n: 5, part: RP, topic: "Spores",
      text: "Which of the following explains why spores are lighter and smaller than seeds?",
      options: ["So they can grow faster", "So they are not eaten by animals", "So they can be easily dispersed by wind", "So they contain more food"], key: "C",
      act: { type: "judge", title: "Tiny, light spores", task: "Mark the sentence that gives the reason.", labels: ["The reason", "Not it"], statements: statements(["So they can grow faster", "So they are not eaten by animals", "So they can be easily dispersed by wind", "So they contain more food"]), rule: { type: "pickTrue" } },
      hint: "Dust floats in the air because it is tiny and light.",
    },
    {
      n: 6, part: RP, topic: "Vegetative propagation",
      text: "Why does planting new trees through stem cuttings not result in new plant varieties?",
      options: ["Because roots are not used", "Because no flowers are formed", "Because it is a slow process", "Because no genetic variation occurs"], key: "D",
      act: { type: "judge", title: "Same as the parent", task: "Mark the sentence that gives the reason.", labels: ["The reason", "Not it"], statements: statements(["Because roots are not used", "Because no flowers are formed", "Because it is a slow process", "Because no genetic variation occurs"]), rule: { type: "pickTrue" } },
      hint: "A cutting is a piece of the same plant. Can it be any different?",
    },
    {
      n: 7, part: RP, topic: "Vegetative propagation",
      text: "A plant like Bryophyllum has buds on the edges of its leaves. What kind of reproduction does it show?",
      options: ["By roots", "By seeds", "By spores", "By leaves"], key: "D",
      act: { type: "sort", title: "How does each plant start new plants?", task: "Put each plant in a box.", bins: ["By roots", "By seeds", "By spores", "By leaves"], items: items(["Sweet potato", "Mango", "Fern", "Bryophyllum"]).map((it) => ({ id: it.id, label: it.label })), rule: { type: "where", item: "Bryophyllum" } },
      hint: "Where on Bryophyllum are the buds?",
    },
    {
      n: 8, part: RP, topic: "Vegetative propagation",
      text: "Rohan planted a potato with ‘eyes’ (buds) in the soil. After a few weeks, a new plant grew. What method of reproduction is this?",
      options: ["By seed", "By stem", "By leaves", "By spores"], key: "B",
      act: { type: "sort", title: "How does each plant start new plants?", task: "Put each plant in a box.", bins: ["By seed", "By stem", "By leaves", "By spores"], items: items(["Mango", "Potato", "Bryophyllum", "Fern"]).map((it) => ({ id: it.id, label: it.label })), rule: { type: "where", item: "Potato" } },
      hint: "A potato grows underground, but it has buds, so it is not a root.",
    },
    {
      n: 9, part: RP, topic: "Seed dispersal",
      text: "Which of these helps seeds to be dispersed by animals?",
      options: ["Wings", "Hairy covering", "Hooks or spines", "Lightweight structure"], key: "C",
      act: { type: "sort", title: "Wind or animals?", task: "Put each seed feature with what carries the seed away.", bins: ["Carried by wind", "Carried by animals"], items: items(["Wings", "Hairy covering", "Hooks or spines", "Lightweight structure"]), rule: { type: "inBin", bin: 1 } },
      hint: "Which seeds stick to your socks after a walk in the grass?",
    },
    {
      n: 10, part: RP, topic: "Vegetative propagation",
      text: "Why do plants reproduce through different parts like roots, stems, and leaves instead of just seeds?",
      options: ["To confuse animals", "To grow only in winter", "To increase chances of survival", "To avoid germination"], key: "C",
      act: { type: "judge", title: "Many ways to grow", task: "Mark the sentence that gives the reason.", labels: ["The reason", "Not it"], statements: statements(["To confuse animals", "To grow only in winter", "To increase chances of survival", "To avoid germination"]), rule: { type: "pickTrue" } },
      hint: "If seeds fail one year, what else can grow?",
    },
    {
      n: 11, part: RP, topic: "Seed dispersal",
      text: "Which of the following is a correct match?",
      options: ["Coconut – Wind dispersal", "Maple – Water dispersal", "Lotus – Water dispersal", "Xanthium – Wind dispersal"], key: "C",
      act: {
        type: "slots", variant: "match", title: "How is each seed carried?", task: "Drop wind, water or animals on each plant. Cards can be used again.",
        slots: [{ id: "co", label: "Coconut" }, { id: "ma", label: "Maple" }, { id: "lo", label: "Lotus" }, { id: "xa", label: "Xanthium" }],
        tiles: ["Wind", "Water", "Animals"].map((t) => ({ id: t, label: t })), reuse: true,
        rule: { type: "agrees", table: { A: "co=Wind", B: "ma=Water", C: "lo=Water", D: "xa=Wind" } },
      },
      hint: "Maple seeds have wings. Xanthium fruits are covered in hooks.",
    },
  ],
});

/* ───────────────────────── 3 · Logical Reasoning ───────────────────────── */

const LR = "Logical Reasoning";
const reasoning = build({
  key: "lr",
  grade: 5,
  examId: "nso-class5-reasoning",
  code: "NSO-G5-REASONING",
  title: "NSO Practice – Class 5: Logical Reasoning",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Five NSO Logical Reasoning puzzles: symbols in a row, a calendar, words from letters, a mirror image and a hidden figure.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: LR, topic: "Alphanumeric series",
      text: "If all the symbols are removed from the given arrangement, then how many elements will be left?\nS # A 1 P @ R ! 4 T U $ K O 5 © L N * H 8",
      options: ["16", "14", "15", "18"], key: "C",
      act: { type: "reason", game: "symbols", title: "Knock out the symbols", task: "Knock every symbol off the shelves, then count what is left." },
      hint: "Letters and numbers stay. Count the symbols first.",
    },
    {
      n: 2, part: LR, topic: "Calendar",
      text: "Neha took leave only from 5th March to 21st March 20XX from her office. If every Sunday and second Saturday is a holiday, then for how many days was she present in her office in March 20XX? (1st March 20XX is a Tuesday.)",
      options: ["13", "12", "15", "14"], key: "A",
      act: { type: "reason", game: "calendar", title: "Neha's March", task: "Mark the leave days and the days the office is closed." },
      hint: "Count only the days she was not on leave, and leave out the Sundays and the second Saturday.",
    },
    {
      n: 3, part: LR, topic: "Word formation",
      text: "Find the word that CANNOT be formed from the letters of the given word.\nCHOCOLATE",
      options: ["CATCH", "CLOTH", "CHEAT", "CLASH"], key: "D",
      act: { type: "reason", game: "letters", title: "Words from CHOCOLATE", task: "Spell each option with the letter blocks." },
      hint: "Check every letter of each option against CHOCOLATE.",
    },
    {
      n: 4, part: LR, topic: "Mirror images", media: "nso5/lr4",
      text: "Select the correct mirror image of the given figure.",
      options: picOpts("nso5/lr4", ["Figure A", "Figure B", "Figure C", "Figure D"]), key: "D",
      act: { type: "reason", game: "mirror", title: "A copy you can flip", task: "Flip a copy of the figure and compare it with the options." },
      hint: "A mirror at the side swaps left and right, but not top and bottom.",
    },
    {
      n: 5, part: LR, topic: "Embedded figures", media: "nso5/lr5",
      text: "Which of the following figures is not exactly embedded in the given figure as one of its parts?",
      options: picOpts("nso5/lr5", ["Figure A", "Figure B", "Figure C", "Figure D"]), key: "C",
      act: { type: "reason", game: "embed", title: "Colour the lines", task: "Colour the lines that make each option's shape." },
      hint: "Look for two lines that cross each other inside the triangle.",
    },
  ],
});

export const NSO5_PAPERS = [animals, reproduction, reasoning];
export const NSO5_QUESTIONS: Question[] = NSO5_PAPERS.flatMap((p) => p.questions);
export const NSO5_EXAMS: Exam[] = NSO5_PAPERS.map((p) => p.exam);
