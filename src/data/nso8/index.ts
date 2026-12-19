import type { Question } from "@/types/question";
import type { Exam } from "@/types/exam";
import { build, picItems, picOpts } from "@/data/nso2";
import { blank, clues, judge, sort } from "@/data/nso6";
import { chart, falseSet, sentence } from "@/data/nso7";

/**
 * SOF National Science Olympiad (NSO) · Class 8 — four worksheets from the school's NSO pack.
 *
 *   1. NSO Practice – Class 8: Crop Production and Management       10 questions
 *   2. NSO Practice – Class 8: Microorganisms                       10 questions
 *   3. NSO Practice – Class 8: Conservation of Plants and Animals   10 questions
 *   4. NSO Practice – Class 8: Friction                             10 questions
 *
 * None of the four sheets came with a key; every answer here is worked out.
 * Wording and options are the printed ones, with clear typos fixed. Changes from the sheets:
 *   Friction Q3      the printed option (d) "f3 < f1 < f2" has its signs reversed; the ball that takes
 *                    longest meets the most friction, so (d) is printed as "f3 > f1 > f2".
 *   Friction Q8      option (b) "Is downward" was missing from the sheet and its figure was not kept;
 *                    both are restored (the figure is redrawn).
 *   Microorganisms Q10  "five statements" → "these statements" (four are printed).
 * Pictures are crops of the papers in /public/papers/nso8/.
 */

const PQ = "Practice Questions";
const fig = (n: string) => `nso8/${n}_fig`;
const GRAPHS = ["Graph A", "Graph B", "Graph C", "Graph D"];
const DIAGRAMS = ["Diagram A", "Diagram B", "Diagram C", "Diagram D"];
const [gridA, gridB, gridC] = picOpts("nso8/cp10", ["Field A", "Field B", "Field C"]);

/* ───────────── 1. Crop production and management ───────────── */

const crop = build({
  key: "cp",
  grade: 8,
  examId: "nso-class8-crop-production",
  code: "NSO-G8-CROP",
  title: "NSO Practice – Class 8: Crop Production and Management",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 8 NSO practice on kharif and rabi crops, farm tools, manure, irrigation, weedicides and mixed cropping. 10 questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: PQ, topic: "Kharif and rabi crops",
      text: "X is a kharif crop whereas Y is a rabi crop. Select the option that correctly identifies X and Y.",
      options: ["X: Cotton, Y: Mustard", "X: Groundnut, Y: Maize", "X: Pea, Y: Gram", "X: Wheat, Y: Paddy"], key: "A",
      act: chart("Sow by season", "Kharif crops are sown in the rainy season, rabi crops in winter. Drop a crop on X and on Y.", ["X", "Y"], ["Cotton", "Mustard", "Groundnut", "Maize", "Pea", "Gram", "Wheat", "Paddy"], { A: "Cotton|Mustard", B: "Groundnut|Maize", C: "Pea|Gram", D: "Wheat|Paddy" }),
      hint: "Paddy, maize, cotton and groundnut are kharif. Wheat, gram, pea and mustard are rabi.",
    },
    {
      n: 2, part: PQ, topic: "Agricultural implements", media: fig("cp02"),
      text: "Identify the agricultural implement shown in the given figure and select the correct statement regarding it.\nThe given agricultural implement is used to",
      options: ["Level the crop field for uniform distribution of water", "Remove the weeds manually", "Sow the seeds at proper distances", "Separate the grains from the chaff."], key: "B",
      act: judge("A hand tool", "This short hand tool is a khurpi. Mark each job: is it what the khurpi does?", ["Level the crop field for uniform distribution of water", "Remove the weeds manually", "Sow the seeds at proper distances", "Separate the grains from the chaff."], ["Its job", "Not its job"]),
      hint: "A khurpi is held in one hand to dig out small unwanted plants.",
    },
    {
      n: 3, part: PQ, topic: "Manure",
      text: "Which of the following are correct statements?\n(i) Manure enhances the water holding capacity of the soil.\n(ii) Manure is nutrient specific i.e. supplies a particular desired nutrient.\n(iii) Manure decreases the number of friendly microbes.\n(iv) Manure improves the texture of the soil.\n(v) Manures are very rich in specific plant nutrients like nitrogen, phosphorus and potassium.",
      options: ["(i), (iii) and (v) only", "(i) and (iv) only", "(ii), (iii), (iv) and (v) only", "(ii), (iii) and (v) only"], key: "B",
      act: falseSet("Manure or fertiliser?", "Mark each statement about manure correct or incorrect.", [
        ["i", "(i) Manure enhances the water holding capacity of the soil."],
        ["ii", "(ii) Manure is nutrient specific i.e. supplies a particular desired nutrient."],
        ["iii", "(iii) Manure decreases the number of friendly microbes."],
        ["iv", "(iv) Manure improves the texture of the soil."],
        ["v", "(v) Manures are very rich in specific plant nutrients like nitrogen, phosphorus and potassium."],
      ], { A: "ii,iv", B: "ii,iii,v", C: "i", D: "i,iv" }, ["Correct", "Incorrect"]),
      hint: "Being nutrient specific and rich in N, P and K describes a fertiliser.",
    },
    {
      n: 4, part: PQ, topic: "Selection of seeds",
      text: "Take a beaker and fill half of it with water. Put some wheat seeds in it, stir it and wait for some time. Which of the following holds true regarding the observation and inference of this experiment?",
      options: ["Healthy seeds being lighter float on the surface of water.", "Damaged seeds being lighter float on the surface of water.", "Some healthy seeds and some damaged seeds float on the surface of water.", "Damaged seeds being heavier settle down at the bottom."], key: "B",
      act: judge("Sink or float", "Damaged seeds are hollow. Mark each statement true or false.", ["Healthy seeds being lighter float on the surface of water.", "Damaged seeds being lighter float on the surface of water.", "Some healthy seeds and some damaged seeds float on the surface of water.", "Damaged seeds being heavier settle down at the bottom."]),
      hint: "A hollow seed is lighter than water of the same size.",
    },
    {
      n: 5, part: PQ, topic: "Manure and fertilisers",
      text: "Which of the following is not an advantage of using manure over fertiliser?",
      options: ["It is rich in inorganic nutrients, i.e., nitrogen, phosphorus and potassium.", "It enhances water holding capacity of the soil.", "It replenishes the soil nutrients and also restores its texture.", "It makes the soil porous due to which exchange of gases becomes easy."], key: "A",
      act: judge("Why farmers use manure", "Mark each one: is it an advantage of manure?", ["It is rich in inorganic nutrients, i.e., nitrogen, phosphorus and potassium.", "It enhances water holding capacity of the soil.", "It replenishes the soil nutrients and also restores its texture.", "It makes the soil porous due to which exchange of gases becomes easy."], ["Advantage of manure", "Not an advantage"], true),
      hint: "Manure is organic. Which line describes a fertiliser instead?",
    },
    {
      n: 6, part: PQ, topic: "Irrigation",
      text: "Read the given list of few methods of irrigation.\n(i) Moat  (ii) Sprinkler system  (iii) Dhekli  (iv) Chain pump  (v) Drip system  (vi) Rahat\nHow many of these are traditional methods (p) and modern methods (q) of irrigation?",
      options: ["p: 3, q: 3", "p: 4, q: 2", "p: 5, q: 1", "p: 2, q: 4"], key: "B",
      act: chart("Old ways and new", "Drop Traditional or Modern on each method, then count.", ["Moat", "Sprinkler system", "Dhekli", "Chain pump", "Drip system", "Rahat"], ["Traditional", "Modern"], { B: "Traditional|Modern|Traditional|Traditional|Modern|Traditional" }),
      hint: "Sprinklers and drips are the water-saving modern methods.",
    },
    {
      n: 7, part: PQ, topic: "Weedicides and pesticides", media: fig("cp07"),
      text: "Refer to the given Venn diagram and select the correct option.",
      options: ["P: Butachlor, Q: Gammaxane", "P: Disyston, Q: Dalapon", "P: Gammaxane, Q: Siniazine", "P: MCPA, Q: Metolachlor"], key: "A",
      act: chart("Name the chemicals", "P is a chemical that removes weeds. Q is a chemical that protects the crop from pests. Drop one on each.", ["P", "Q"], ["Butachlor", "Gammaxane", "Disyston", "Dalapon", "Siniazine", "MCPA", "Metolachlor"], { A: "Butachlor|Gammaxane", B: "Disyston|Dalapon", C: "Gammaxane|Siniazine", D: "MCPA|Metolachlor" }),
      hint: "Butachlor kills weeds; Gammaxane kills insects.",
    },
    {
      n: 8, part: PQ, topic: "Agricultural implements", media: fig("cp08"),
      text: "Identify the given agricultural implement and select the correct statement regarding it.",
      options: ["It is used to remove unwanted plants that grow along with crops.", "It is used to sow seeds at an equal distance and proper depth.", "It helps to level the soil before sowing of seeds to prevent soil erosion by wind or water.", "It is used to separate grain from chaff."], key: "B",
      act: judge("Name the tool", "The funnel on top feeds seeds down the tubes. Mark each job: is it what this tool does?", ["It is used to remove unwanted plants that grow along with crops.", "It is used to sow seeds at an equal distance and proper depth.", "It helps to level the soil before sowing of seeds to prevent soil erosion by wind or water.", "It is used to separate grain from chaff."], ["Its job", "Not its job"]),
      hint: "This is a seed drill.",
    },
    {
      n: 9, part: PQ, topic: "Irrigation", media: fig("cp09"),
      text: "Refer to the given flow chart and select the correct statement regarding P, Q and R.",
      options: ["P could be moat whereas R could be rahat.", "P could be dhekli whereas R could be drip irrigation.", "Q could be dhekli whereas R could be chain pump.", "Q could be sprinkler irrigation whereas R could be dhekli."], key: "B",
      act: judge("Follow the chart", "P is traditional and done by hand. Q is traditional but not by hand. R is modern. Mark each statement true or false.", ["P could be moat whereas R could be rahat.", "P could be dhekli whereas R could be drip irrigation.", "Q could be dhekli whereas R could be chain pump.", "Q could be sprinkler irrigation whereas R could be dhekli."]),
      hint: "R is the 'No' branch of 'traditional', so it must be a modern method.",
    },
    {
      n: 10, part: PQ, topic: "Mixed cropping", media: fig("cp10"),
      text: "In which of the following agricultural practices, the nutrient requirements of one crop are fulfilled by the other crop?",
      options: [gridA, gridB, gridC, "Both A and C"], key: "A",
      act: clues("Partners in a field", "Use the note to read each field. Tick every clue that fits.", ["One crop is a pulse (it adds nitrogen to the soil)", "The other crop is not a pulse, so it uses that nitrogen"], ["Field A", "Field B", "Field C", "Both A and C"]),
      hint: "Green bean and pea are both pulses; maize and rice are cereals.",
    },
  ],
});

/* ───────────── 2. Microorganisms ───────────── */

const microbes = build({
  key: "mo",
  grade: 8,
  examId: "nso-class8-microorganisms",
  code: "NSO-G8-MICROBES",
  title: "NSO Practice – Class 8: Microorganisms",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 8 NSO practice on kinds of microorganisms, useful and harmful microbes, diseases, vaccines and fermentation. 10 questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: PQ, topic: "Kinds of microorganisms", media: fig("mo01"),
      text: "Identify the given organisms (P-S) and select the correct statement regarding them.",
      options: ["Cell wall is present in P whereas it is absent in Q, R and S.", "R is eukaryotic organism whereas P, Q and S are prokaryotic.", "Q is photosynthetic whereas S is parasitic in nature.", "P and R are considered as connecting link between living and non-living things."], key: "C",
      act: judge("Name the microbes", "P is a protozoan, Q a green alga, R a mould and S a parasite. Mark each statement true or false.", ["Cell wall is present in P whereas it is absent in Q, R and S.", "R is eukaryotic organism whereas P, Q and S are prokaryotic.", "Q is photosynthetic whereas S is parasitic in nature.", "P and R are considered as connecting link between living and non-living things."]),
      hint: "Q has a cup-shaped chloroplast.",
    },
    {
      n: 2, part: PQ, topic: "Kinds of microorganisms",
      text: "Read the given statements and select the option that correctly states them as true (T) and false (F).\nP. Fungi are non-green saprophytic plants that reproduce only by asexual method.\nQ. Algae are always multicellular and live in colonies.\nR. Comma shaped bacteria called vibrio cause common cold.\nS. Tetracycline, erythromycin and streptomycin are some antibiotics made from bacteria or fungi.",
      options: ["P: F, Q: T, R: T, S: F", "P: T, Q: T, R: T, S: F", "P: F, Q: F, R: F, S: T", "P: T, Q: F, R: F, S: F"], key: "C",
      act: falseSet("True or false?", "Mark each statement true or false.", [
        ["P", "P. Fungi are non-green saprophytic plants that reproduce only by asexual method."],
        ["Q", "Q. Algae are always multicellular and live in colonies."],
        ["R", "R. Comma shaped bacteria called vibrio cause common cold."],
        ["S", "S. Tetracycline, erythromycin and streptomycin are some antibiotics made from bacteria or fungi."],
      ], { A: "P,S", B: "S", C: "P,Q,R", D: "Q,R,S" }),
      hint: "Watch for 'only' and 'always'. Vibrio causes cholera; colds are caused by viruses.",
    },
    {
      n: 3, part: PQ, topic: "Vaccines",
      text: "Study the given correlation.\nHeat treatment : Sterilisation : : Vaccination : X\nHere, X refers to ______.",
      options: ["Pasteurisation", "Immunisation", "Fertilisation", "Inoculation"], key: "B",
      act: blank("Complete the pair", "Heat treatment leads to sterilisation. What does vaccination lead to? Drop a word in the blank.", "Heat treatment : Sterilisation : : Vaccination : {x}", ["Pasteurisation", "Immunisation", "Fertilisation", "Inoculation"]),
      hint: "A vaccine makes the body immune to a disease.",
    },
    {
      n: 4, part: PQ, topic: "Diseases",
      text: "Select the incorrect statement.",
      options: ["Anthrax is a bacterial disease that affects humans and cattle.", "Clostridium botulinum causes a serious type of food poisoning.", "Citrus canker is a viral disease that affects citrus fruits.", "Yellow vein mosaic is a viral disease that affects bhindi."], key: "C",
      act: judge("Find the slip", "Mark each statement correct or incorrect.", ["Anthrax is a bacterial disease that affects humans and cattle.", "Clostridium botulinum causes a serious type of food poisoning.", "Citrus canker is a viral disease that affects citrus fruits.", "Yellow vein mosaic is a viral disease that affects bhindi."], ["Correct", "Incorrect"], true),
      hint: "Citrus canker is caused by a bacterium.",
    },
    {
      n: 5, part: PQ, topic: "Useful and harmful microbes",
      text: "Select the option that correctly identifies the incorrect match.\n(i) Streptomyces – Causes malaria\n(ii) Rhizobium – Bacterium responsible for curdling of milk\n(iii) Penicillium – Fungus from which an antibiotic is obtained\n(iv) Euglena – Nitrogen fixing bacteria\n(v) Salmonella – Causes food poisoning",
      options: ["(i), (ii) and (iii) only", "(iii), (iv) and (v) only", "(i), (ii) and (iv) only", "(i), (iv) and (v) only"], key: "C",
      act: falseSet("Check each match", "Mark each match correct or incorrect.", [
        ["i", "(i) Streptomyces – Causes malaria"],
        ["ii", "(ii) Rhizobium – Bacterium responsible for curdling of milk"],
        ["iii", "(iii) Penicillium – Fungus from which an antibiotic is obtained"],
        ["iv", "(iv) Euglena – Nitrogen fixing bacteria"],
        ["v", "(v) Salmonella – Causes food poisoning"],
      ], { A: "i,ii,iii", B: "iii,iv,v", C: "i,ii,iv", D: "i,iv,v" }, ["Correct match", "Incorrect match"]),
      hint: "Malaria comes from a protozoan, curd from Lactobacillus, and Euglena is an alga.",
    },
    {
      n: 6, part: PQ, topic: "Bacteria", media: fig("mo06"),
      text: "Refer to the given figures of bacteria P, Q, R and S and read the given statements regarding them.\n(i) Bacterium P can be the causal organism of tuberculosis.\n(ii) Bacterium Q can cause pneumonia.\n(iii) Bacterium S can convert lactose sugar of milk into lactic acid.\n(iv) Bacterium R can be the causal organism of syphilis.\nWhich of these statements is/are correct?",
      options: ["(i) and (ii) only", "(iii) and (iv) only", "(i), (iii) and (iv) only", "(ii) and (iii) only"], key: "B",
      act: falseSet("Shapes of bacteria", "P is round (coccus), Q comma-shaped, R spiral and S rod-shaped. Mark each statement true or false.", [
        ["i", "(i) Bacterium P can be the causal organism of tuberculosis."],
        ["ii", "(ii) Bacterium Q can cause pneumonia."],
        ["iii", "(iii) Bacterium S can convert lactose sugar of milk into lactic acid."],
        ["iv", "(iv) Bacterium R can be the causal organism of syphilis."],
      ], { A: "iii,iv", B: "i,ii", C: "ii", D: "i,iv" }),
      hint: "TB is caused by a rod. Lactobacillus is a rod. Syphilis is caused by a spiral bacterium.",
    },
    {
      n: 7, part: PQ, topic: "Useful microbes",
      text: "Which among the given pairs of microorganisms is involved in the production of cheese?",
      options: ["Penicillium, Gelidium", "Nostoc, Lactobacillus", "Streptococcus, Anabaena", "Lactobacillus, Streptococcus"], key: "D",
      act: sort("Into the dairy", "Put each pair in a box. Both microbes must help make cheese.", ["Both make cheese", "Not both"], ["Penicillium, Gelidium", "Nostoc, Lactobacillus", "Streptococcus, Anabaena", "Lactobacillus, Streptococcus"], 0),
      hint: "Gelidium is a seaweed; Nostoc and Anabaena are blue-green algae.",
    },
    {
      n: 8, part: PQ, topic: "Viruses",
      text: "Viruses which infect bacteria are called ______.",
      options: ["Bacteriophages", "Phycophages", "Cyanophages", "Mycophages"], key: "A",
      act: blank("Name the virus", "'Phage' means 'eater'. Drop the right word in the blank.", "Viruses which infect bacteria are called {x}.", ["Bacteriophages", "Phycophages", "Cyanophages", "Mycophages"]),
      hint: "Bacteria + phage.",
    },
    {
      n: 9, part: PQ, topic: "Parasitic plants", media: fig("mo09"),
      text: "Refer to the given Venn diagram and select the correct option regarding X and Y.",
      options: ["X: Rafflesia, Y: Cuscuta", "X: Nepenthes, Y: Rafflesia", "X: Cuscuta, Y: Rafflesia", "X: Mistletoe, Y: Bladderwort"], key: "C",
      act: chart("Place the parasites", "X is a parasitic plant that lives on the stem of its host. Y is one that lives on the roots. Drop a plant on each.", ["X", "Y"], ["Rafflesia", "Cuscuta", "Nepenthes", "Mistletoe", "Bladderwort"], { A: "Rafflesia|Cuscuta", B: "Nepenthes|Rafflesia", C: "Cuscuta|Rafflesia", D: "Mistletoe|Bladderwort" }),
      hint: "Cuscuta (amarbel) winds round stems. Rafflesia grows on roots.",
    },
    {
      n: 10, part: PQ, topic: "Fermentation",
      text: "The manufacture of bread, beer and wine involves alcoholic fermentation of glucose to ethanol by yeast. Which of the following statements concerning this process are correct?\nI. Yeast carries out fermentation because yeast cells lack mitochondria.\nII. For every molecule of ethanol produced, one molecule of CO₂ evolves.\nIII. For every one molecule of glucose fermented, net two molecules of ATP are generated.\nIV. Glycolysis is an integral part of this fermentation.",
      options: ["I and II only", "I, II, III and IV", "II, III and IV only", "I and IV only"], key: "C",
      act: falseSet("Inside the yeast", "Glucose → 2 ethanol + 2 CO₂, with 2 ATP. Mark each statement true or false.", [
        ["I", "I. Yeast carries out fermentation because yeast cells lack mitochondria."],
        ["II", "II. For every molecule of ethanol produced, one molecule of CO₂ evolves."],
        ["III", "III. For every one molecule of glucose fermented, net two molecules of ATP are generated."],
        ["IV", "IV. Glycolysis is an integral part of this fermentation."],
      ], { A: "III,IV", B: "", C: "I", D: "II,III" }),
      hint: "Yeast cells do have mitochondria; they ferment when there is no oxygen.",
    },
  ],
});

/* ───────────── 3. Conservation of plants and animals ───────────── */

const ANIMALS = ["Siberian crane", "One-horned rhinoceros", "Chinkara", "Royal Bengal Tiger"];

const conservation = build({
  key: "cn",
  grade: 8,
  examId: "nso-class8-conservation",
  code: "NSO-G8-CONSERVE",
  title: "NSO Practice – Class 8: Conservation of Plants and Animals",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 8 NSO practice on protected areas, national parks, biosphere reserves, deforestation and endangered and extinct species. 10 questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: PQ, topic: "Conserving biodiversity",
      text: "Which of the following is an ex-situ method of conserving biodiversity?",
      options: ["Zoological park", "Wildlife sanctuary", "National park", "Biosphere reserve"], key: "A",
      act: sort("Home or away", "Ex-situ means away from the natural home. Put each place in a box.", ["Ex-situ: away from the natural home", "In-situ: in the natural home"], ["Zoological park", "Wildlife sanctuary", "National park", "Biosphere reserve"], 0),
      hint: "Which one keeps animals in enclosures away from their habitat?",
    },
    {
      n: 2, part: PQ, topic: "Conservation",
      text: "Select the incorrect statement.",
      options: ["In Garhwal region of Uttarakhand, Chipko Movement, a tree hugging movement was started to save trees from cutting down.", "Silviculture is the practice of controlling the establishment, health and quality of forests.", "Poaching is a major threat to wildlife.", "An arboretum is a place that maintains the stocks of viable seeds, tissue culture and frozen germplasm."], key: "D",
      act: judge("Find the slip", "Mark each statement correct or incorrect.", ["In Garhwal region of Uttarakhand, Chipko Movement, a tree hugging movement was started to save trees from cutting down.", "Silviculture is the practice of controlling the establishment, health and quality of forests.", "Poaching is a major threat to wildlife.", "An arboretum is a place that maintains the stocks of viable seeds, tissue culture and frozen germplasm."], ["Correct", "Incorrect"], true),
      hint: "An arboretum is a garden of trees. Seeds and frozen germplasm are kept in a gene bank.",
    },
    {
      n: 3, part: PQ, topic: "National parks",
      text: "Select the incorrect match.",
      options: ["Kanha National Park – Madhya Pradesh", "Kaziranga National Park – Assam", "Sunderbans National Park – West Bengal", "Gir National Park – Jharkhand"], key: "D",
      act: judge("Parks on the map", "Mark each match correct or incorrect.", ["Kanha National Park – Madhya Pradesh", "Kaziranga National Park – Assam", "Sunderbans National Park – West Bengal", "Gir National Park – Jharkhand"], ["Correct match", "Incorrect match"], true),
      hint: "Gir is home to the Asiatic lion.",
    },
    {
      n: 4, part: PQ, topic: "Protected areas", media: fig("cn04"),
      text: "Refer to the given Venn diagram and select the correct statement regarding X.",
      options: ["X could be located in Gujarat and it provides shelter to Asiatic lions.", "X could be located in Karnataka and it provides shelter to Royal Bengal Tiger.", "X could be located in Uttarakhand and is famous for one-horned rhinoceros.", "None of these"], key: "A",
      act: {
        type: "venn", title: "Sanctuary and park", task: "For each place, answer yes or no for each circle. X is where both circles meet.", mode: "items",
        sets: [{ id: "ws", label: "Wildlife Sanctuary" }, { id: "np", label: "National Park" }], letters: { "np+ws": "X" },
        items: [{ label: "Gir, Gujarat (Asiatic lions)", opt: "A" }, { label: "A Karnataka tiger forest", opt: "B" }, { label: "An Uttarakhand rhino park", opt: "C" }], target: "np+ws",
      },
      hint: "Gir is both a national park and a wildlife sanctuary. One-horned rhinos live in Assam.",
    },
    {
      n: 5, part: PQ, topic: "National parks",
      text: "Match the columns and select the correct option from the given codes.\nColumn I: (i) Keoladeo National Park (formerly Bharatpur Bird Sanctuary), (ii) Sundarbans National Park, (iii) Desert National Park, (iv) Kaziranga National Park\nColumn II: P. One-horned rhinoceros, Q. Siberian crane, R. Chinkara, S. Royal Bengal Tiger",
      options: ["(i)-Q, (ii)-P, (iii)-S, (iv)-R", "(i)-S, (ii)-R, (iii)-P, (iv)-Q", "(i)-Q, (ii)-S, (iii)-R, (iv)-P", "(i)-Q, (ii)-R, (iii)-P, (iv)-S"], key: "C",
      act: chart("Who lives where?", "Drop the animal each park is known for.", ["Keoladeo", "Sundarbans", "Desert NP", "Kaziranga"], ANIMALS, {
        A: "Siberian crane|One-horned rhinoceros|Royal Bengal Tiger|Chinkara",
        B: "Royal Bengal Tiger|Chinkara|One-horned rhinoceros|Siberian crane",
        C: "Siberian crane|Royal Bengal Tiger|Chinkara|One-horned rhinoceros",
        D: "Siberian crane|Chinkara|One-horned rhinoceros|Royal Bengal Tiger",
      }),
      hint: "Siberian cranes winter at Bharatpur; chinkara live in the Thar desert.",
    },
    {
      n: 6, part: PQ, topic: "Biosphere reserves",
      text: "Select the correct statement regarding different zones of a biosphere reserve.",
      options: ["Buffer zone is also known as natural zone.", "Limited human activity is permitted in core zone.", "Several human activities are permitted in manipulation zone.", "None of these"], key: "C",
      act: judge("Zones of a reserve", "Core: no human activity. Buffer: limited activity. Manipulation (transition): many activities. Mark each statement true or false.", ["Buffer zone is also known as natural zone.", "Limited human activity is permitted in core zone.", "Several human activities are permitted in manipulation zone.", "None of these"]),
      hint: "The core zone is the natural zone.",
    },
    {
      n: 7, part: PQ, topic: "Deforestation",
      text: "Read the given statements and select the option that correctly identifies them as true (T) and false (F) ones.\n(i) Species introduced into a new locality from some other areas are called migratory species.\n(ii) Decrease in concentration of carbon dioxide in atmosphere may lead to global warming.\n(iii) Decrease in number of trees could cause floods.\n(iv) Planting trees on a large scale in areas previously not occupied by forest is called deforestation.",
      options: ["(i) F, (ii) F, (iii) T, (iv) F", "(i) F, (ii) T, (iii) F, (iv) T", "(i) T, (ii) T, (iii) F, (iv) F", "(i) F, (ii) F, (iii) T, (iv) T"], key: "A",
      act: falseSet("True or false?", "Mark each statement true or false.", [
        ["i", "(i) Species introduced into a new locality from some other areas are called migratory species."],
        ["ii", "(ii) Decrease in concentration of carbon dioxide in atmosphere may lead to global warming."],
        ["iii", "(iii) Decrease in number of trees could cause floods."],
        ["iv", "(iv) Planting trees on a large scale in areas previously not occupied by forest is called deforestation."],
      ], { A: "i,ii,iv", B: "i,iii", C: "iii,iv", D: "i,ii" }),
      hint: "New species brought in are exotic. More CO₂ causes warming. Planting trees is afforestation.",
    },
    {
      n: 8, part: PQ, topic: "Loss of biodiversity", media: fig("cn08"),
      text: "Identify W, X and Y in the given diagram and select the correct option.",
      options: ["W: Migration, X: Creation of protected areas, Y: Deforestation", "W: Introduction of exotic species, X: Afforestation, Y: Ex situ conservation", "W: Deforestation, X: Introduction of exotic species, Y: Pollution", "W: In situ conservation, X: Pollution, Y: Migration"], key: "C",
      act: chart("What harms nature?", "W, X and Y all lead to loss of biodiversity. Drop a cause on each.", ["W", "X", "Y"], ["Migration", "Creation of protected areas", "Deforestation", "Introduction of exotic species", "Afforestation", "Ex situ conservation", "Pollution", "In situ conservation"], {
        A: "Migration|Creation of protected areas|Deforestation",
        B: "Introduction of exotic species|Afforestation|Ex situ conservation",
        C: "Deforestation|Introduction of exotic species|Pollution",
        D: "In situ conservation|Pollution|Migration",
      }),
      hint: "Protected areas, afforestation and conservation save biodiversity.",
    },
    {
      n: 9, part: PQ, topic: "Conservation",
      text: "Read the given statements and select the option that correctly fills the blanks in any two of them.\n(i) Species of plants and animals that are found exclusively in a particular area and do not occur naturally anywhere else are called ______ species.\n(ii) ______ are the large areas of protected land for conservation of wildlife, plant and animal resources and traditional life of tribals living in the area.\n(iii) ______ is the major cause leading to desertification.\n(iv) Zoological park, botanical gardens and gene banks are ______ methods of conservation of biodiversity.",
      options: ["(i) Extinct, (ii) National park", "(ii) Biosphere reserve, (iii) Deforestation", "(i) Endemic, (iv) In situ", "(iii) Afforestation, (iv) Ex situ"], key: "B",
      act: clues("Fill two blanks", "Tick every clue that fits each option.", ["Its first word fits its blank", "Its second word fits its blank"], ["(i) Extinct, (ii) National park", "(ii) Biosphere reserve, (iii) Deforestation", "(i) Endemic, (iv) In situ", "(iii) Afforestation, (iv) Ex situ"]),
      hint: "Both words in the option must fit.",
    },
    {
      n: 10, part: PQ, topic: "Extinct species",
      text: "Which of the following is an extinct species?",
      options: ["Snow leopard", "Sea mink", "Water hyacinth", "Lion-tailed macaque"], key: "B",
      act: sort("Gone forever?", "Put each one in a box.", ["Extinct", "Still living"], ["Snow leopard", "Sea mink", "Water hyacinth", "Lion-tailed macaque"], 0),
      hint: "The sea mink was hunted out of existence in the 1800s.",
    },
  ],
});

/* ───────────── 4. Friction ───────────── */

const friction = build({
  key: "fr",
  grade: 8,
  examId: "nso-class8-friction",
  code: "NSO-G8-FRICTION",
  title: "NSO Practice – Class 8: Friction",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 8 NSO practice on the direction of friction, static and sliding friction, fluid friction, force diagrams and friction on slopes and ice. 10 questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: PQ, topic: "Direction of friction", media: fig("fr01"),
      text: "A unicycle is being peddled and is moving in the direction as shown in the given figure. The direction which indicates the frictional force acting on the wheel is:",
      options: ["R", "P", "S", "Q"], key: "B",
      act: judge("Which arrow is friction?", "The pedalled wheel pushes the ground backward, and the ground pushes the wheel the other way. Mark each arrow.", ["R", "P", "S", "Q"], ["Friction", "Not friction"]),
      hint: "S is the weight and Q the push of the ground upward. Friction acts along the ground.",
    },
    {
      n: 2, part: PQ, topic: "Static and sliding friction",
      text: "Why does a horse need to pull harder during the first few steps in pulling the cart?",
      options: ["Limiting friction is greater than dynamic friction.", "Sliding friction is less than rolling friction.", "No frictional force acts after the cart comes in motion.", "Air friction is greater during first few steps."], key: "A",
      act: judge("Getting started", "Mark each statement true or false.", ["Limiting friction is greater than dynamic friction.", "Sliding friction is less than rolling friction.", "No frictional force acts after the cart comes in motion.", "Air friction is greater during first few steps."]),
      hint: "It is harder to start something moving than to keep it moving.",
    },
    {
      n: 3, part: PQ, topic: "Friction", media: fig("fr03"),
      text: "There are three long planks, each of length 5 m. Three identical balls are placed on the planks as shown in the figure. Frictional force offered by planks I, II and III on the ball are f1, f2 and f3 respectively.\nIf same force (push) is given to each ball then time taken to leave the planks I, II and III are 2 minutes, 1 minute and 4 minutes respectively. Which of the following options is correct regarding the friction force offered by the planks on the ball?",
      options: ["f1 = f2 = f3", "f1 > f2 = f3", "f1 > f2 > f3", "f3 > f1 > f2"], key: "D",
      act: chart("Slow ball, rough plank", "The more friction, the slower the ball and the longer it takes. Drop a friction level on each plank.", ["Plank I", "Plank II", "Plank III"], ["Most friction", "Middle", "Least friction"], { C: "Most friction|Middle|Least friction", D: "Middle|Least friction|Most friction" }),
      hint: "Plank III took 4 minutes, the longest.",
    },
    {
      n: 4, part: PQ, topic: "Fluid friction",
      text: "When objects move through fluids the frictional force exerted by fluids is called (i) ______. The frictional force on an object in a fluid depends on its (ii) ______ with respect to the fluid. This force also depends on the (iii) ______ of the object and the (iv) ______ of the fluid.",
      options: ["(i) Rolling friction, (ii) Position, (iii) Site, (iv) Nature", "(i) Drag, (ii) Speed, (iii) Shape, (iv) Nature", "(i) Drag, (ii) Acceleration, (iii) Shape, (iv) Density", "(i) Sliding friction, (ii) Speed, (iii) Shape, (iv) Density"], key: "B",
      act: sentence("Fill the four blanks", "Drop a word on each blank.", "When objects move through fluids the frictional force exerted by fluids is called {i}. It depends on the object's {ii} with respect to the fluid, the {iii} of the object and the {iv} of the fluid.", ["i", "ii", "iii", "iv"], ["Rolling friction", "Drag", "Sliding friction", "Position", "Speed", "Acceleration", "Site", "Shape", "Nature", "Density"], {
        A: "Rolling friction|Position|Site|Nature", B: "Drag|Speed|Shape|Nature", C: "Drag|Acceleration|Shape|Density", D: "Sliding friction|Speed|Shape|Density",
      }),
      hint: "Fluid friction is called drag. A faster object feels more drag.",
    },
    {
      n: 5, part: PQ, topic: "Force and friction", media: fig("fr05"),
      text: "Mahesh is pushing a box on the ground. Frictional force between the box and the ground is 2 N. Mass of box is 2 kg. Variable force (F) applied by Mahesh with time is shown in the graph. Which of the following is correct acceleration-time (a-t) graph of the block?",
      options: picOpts("nso8/fr05", GRAPHS), key: "C",
      act: sentence("Push minus friction", "Read F from the graph and take away the 2 N of friction.", "Net force: {a} N from 0 to 2 min, {b} N from 2 to 4 min and {c} N from 4 to 6 min. Divide each by the 2 kg mass to get the acceleration.", ["a", "b", "c"], ["0", "2", "4", "6", "10", "12"], { A: "2|6|12", C: "0|4|10" }),
      hint: "Accelerations are 0, 2 and 5 N/kg.",
    },
    {
      n: 6, part: PQ, topic: "Friction", media: fig("fr06"),
      text: "Ram pushes the box by applying a force of 500 N in horizontal direction so that the box starts sliding along the floor as shown in the figure. Find the points where the frictional force acting on the box is maximum.",
      options: ["P", "Q", "R", "P, Q and R"], key: "A",
      act: clues("Rough or smooth?", "Tick every clue that fits each choice.", ["The box is touching the floor here", "The floor here is rough"], ["P", "Q", "R", "P, Q and R"]),
      hint: "Friction acts where the box rubs on the floor, and rough floors give more of it.",
    },
    {
      n: 7, part: PQ, topic: "Force diagrams",
      text: "An object of weight W is pulled along a rough horizontal surface by a force F. The force of friction is Fr. Which diagram correctly shows the direction of these forces on the object?",
      options: picOpts("nso8/fr07", DIAGRAMS), key: "C",
      act: {
        type: "sort", title: "Check the arrows", task: "Weight points down. Friction points against the pull. Put each diagram in a box.",
        bins: ["All three arrows are right", "An arrow is wrong"], items: picItems("nso8/fr07", DIAGRAMS), rule: { type: "inBin", bin: 0 },
      },
      hint: "Friction opposes the motion, so it points the opposite way to F.",
    },
    {
      n: 8, part: PQ, topic: "Friction", media: fig("fr08"),
      text: "Consider the situation shown in the figure. The wall is smooth but the surfaces of A and B in contact are rough. The friction on B due to A in equilibrium:",
      options: ["Is upward", "Is downward", "Is zero", "The system can't remain in equilibrium."], key: "D",
      act: judge("What holds them up?", "F only pushes sideways and the wall is smooth. Mark each statement true or false.", ["Is upward", "Is downward", "Is zero", "The system can't remain in equilibrium."]),
      hint: "Something must push A and B up to balance their weight. Can a smooth wall do that?",
    },
    {
      n: 9, part: PQ, topic: "Friction on a slope",
      text: "A block A kept on an inclined surface just begins to slide if the inclination is 30°. The block is replaced by another block B and it is found that it just begins to slide if the inclination is 40°.",
      options: ["Mass of A > Mass of B", "Mass of A < Mass of B", "Mass of A = Mass of B", "All the three are possible."], key: "D",
      act: sentence("What sets the angle?", "Drop a word on each blank.", "The angle at which a block starts to slide depends on the {on} between the block and the surface, not on the {off} of the block.", ["on", "off"], ["roughness", "mass", "colour"], { D: "roughness|mass" }),
      hint: "Heavier blocks press harder and so get more friction too; the two cancel.",
    },
    {
      n: 10, part: PQ, topic: "Friction",
      text: "While walking on ice, one should take small steps to avoid slipping. This is because smaller steps ensure",
      options: ["Larger friction", "Smaller friction", "Larger normal force", "Smaller normal force"], key: "B",
      act: judge("Small steps on ice", "Ice can give only a little friction. Mark each reason: is it why small steps help?", ["Larger friction", "Smaller friction", "Larger normal force", "Smaller normal force"], ["The reason", "Not the reason"]),
      hint: "A small step needs less sideways push from the ground, so the little friction ice gives is enough.",
    },
  ],
});

export const NSO8_PAPERS = [crop, microbes, conservation, friction];
export const NSO8_QUESTIONS: Question[] = NSO8_PAPERS.flatMap((p) => p.questions);
export const NSO8_EXAMS: Exam[] = NSO8_PAPERS.map((p) => p.exam);
