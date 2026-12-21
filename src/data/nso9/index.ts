import type { Question } from "@/types/question";
import type { Exam } from "@/types/exam";
import type { CluesCfg, SortCfg } from "@/components/activities/nso-play/types";
import { build, items } from "@/data/nso2";
import { blank, judge, sort, type Four } from "@/data/nso6";
import { chart, falseSet, sentence } from "@/data/nso7";

/**
 * SOF National Science Olympiad (NSO) · Class 9 — four papers from the school's NSO pack.
 *
 *   1. NSO Practice – Class 9: Force, Motion and Pressure    21 questions  (science-mcq.pdf, Physics worksheet 2)
 *   2. NSO Practice – Class 9: Matter and Mixtures           26 questions  (science-mcq.pdf, Chemistry worksheet 2)
 *   3. NSO Practice – Class 9: Cells and Food Tests          20 questions  (science-mcq.pdf, Biology worksheet)
 *   4. NSO Practice – Class 9: Tissues                       10 questions  (written from the notes in Tissues.pdf)
 *
 * No sheet came with a key; every answer is worked out. The worksheets number two questions "18";
 * here they run on in order. Wording and options are the printed ones with typos fixed. Changes:
 *   Physics Q14     option (d) "π" → "πr" (the distance, the natural wrong answer).
 *   Chemistry Q10   "to convert one kilogram of a liquid at its boiling point" + "into vapour".
 *   Chemistry Q13   options (c) "Ink" and (d) "soil" were copied from the next question; written as
 *                   "Scattered" (the answer) and "Transmitted unchanged".
 *   Biology Q7      "The correct common to both plant and animal cells are" → "The correct sequence is";
 *                   (iv) "Rinsing the mount" → "Rinsing the mouth".
 *   Chemistry Q2    options now give the full order of all three gases, so only one is right.
 *   Chemistry Q16, Q20, Q23  a second right option replaced (oxalic acid also sublimes, butter is
 *                   often called an emulsion, steel is iron and carbon).
 *   Biology Q1, Q15 reworded so only one option is right.
 *   Biology Q6      concentrated glycerin draws water out of a living cell, so the answer is exosmosis.
 *   Biology Q9      (c) "Definite shape of cell wall." → "Plant cells have a definite shape due to the cell wall."
 *   Biology Q13     vacuole and lysosome both have a single membrane; (d) "plastids" → "Both vacuole and lysosome".
 *   Tissues         Tissues.pdf is study notes with no questions; all 10 questions are written from those notes.
 */

const PQ = "Practice Questions";
const ABCD = ["A", "B", "C", "D"] as const;
/** Like nso6 `sort`, for questions whose last option is "none of the above": only the first three are sorted. */
const sort3 = (title: string, task: string, bins: string[], words: string[], bin: number): SortCfg => ({
  type: "sort", title, task, bins, items: items(words), rule: { type: "inBin", bin },
});
const clues = (title: string, task: string, list: string[], opts: Four): CluesCfg => ({
  type: "clues", title, task, clues: list, rows: ABCD.map((o, i) => ({ opt: o, label: opts[i] })),
});

/* ───────────── 1. Force, motion and pressure ───────────── */

const physics = build({
  key: "mf",
  grade: 9,
  examId: "nso-class9-force-motion",
  code: "NSO-G9-FORCE",
  title: "NSO Practice – Class 9: Force, Motion and Pressure",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 9 NSO practice on force and momentum, friction, pressure and buoyancy, equations of motion and circular motion. 21 questions.",
  minutesPerQuestion: 2,
  questions: [
    {
      n: 1, part: PQ, topic: "Force",
      text: "Force can change",
      options: ["Velocity of a body", "Direction of a velocity", "Magnitude of a velocity", "All the above"], key: "D",
      act: chart("What can a push change?", "Drop Can change or Cannot change on each.", ["Velocity of a body", "Direction of a velocity", "Magnitude of a velocity"], ["Can change", "Cannot change"], { D: "Can change|Can change|Can change" }),
      hint: "A kick can speed a ball up, slow it down or turn it.",
    },
    {
      n: 2, part: PQ, topic: "Force",
      text: "SI unit of force is",
      options: ["Newton", "Dyne", "Joule", "N-m"], key: "A",
      act: sort("Units in their boxes", "Put each unit in a box.", ["SI unit of force", "Not the SI unit of force"], ["Newton", "Dyne", "Joule", "N-m"], 0),
      hint: "Dyne is the CGS unit of force; joule and N-m measure work.",
    },
    {
      n: 3, part: PQ, topic: "Momentum",
      text: "Rate of change of momentum is known as",
      options: ["Work", "Force", "Impulse", "Energy"], key: "B",
      act: blank("Newton's second law", "Drop the word that completes the law.", "The rate of change of momentum of a body is equal to the {x} acting on it.", ["Work", "Force", "Impulse", "Energy"]),
      hint: "F = (change in momentum) ÷ time.",
    },
    {
      n: 4, part: PQ, topic: "Momentum",
      text: "Momentum of a body increases from 20 kg m/s to 40 kg m/s in 5 seconds, then the force applied is",
      options: ["4 N", "-4 N", "12 N", "-12 N"], key: "A",
      act: sentence("Change over time", "Drop the change in momentum and the time.", "Force = change in momentum ÷ time = {d} kg m/s ÷ {t} s.", ["d", "t"], ["20", "-20", "40", "60", "5"], { A: "20|5", B: "-20|5" }),
      hint: "40 − 20 = 20, and it went up, so the force is forward.",
    },
    {
      n: 5, part: PQ, topic: "Conservation of momentum",
      text: "If no external force acts on a body, then the quantity which remains conserved is",
      options: ["Momentum", "Work", "Energy", "Mass"], key: "A",
      act: judge("No outside push", "Which law needs 'no external force'? Mark each.", ["Momentum", "Work", "Energy", "Mass"], ["Conserved for that reason", "Not this law"]),
      hint: "Only an outside force can change the total momentum.",
    },
    {
      n: 6, part: PQ, topic: "Conservation of momentum",
      text: "When a bullet is fired from a gun, it recoils. This is due to",
      options: ["Conservation of energy", "Mass", "Conservation of momentum", "None"], key: "C",
      act: judge("Kick of the gun", "The bullet goes forward, so the gun moves back. Mark each.", ["Conservation of energy", "Mass", "Conservation of momentum", "None"], ["Explains the recoil", "Does not"]),
      hint: "Before firing the total momentum is zero; after, it must still be zero.",
    },
    {
      n: 7, part: PQ, topic: "Friction",
      text: "When a body slides over the other body, then friction between them is known as",
      options: ["Limiting friction", "Rolling friction", "Sliding friction", "Static friction"], key: "C",
      act: blank("Name the friction", "Drop the name in the blank.", "A body sliding over another body feels {x}.", ["Limiting friction", "Rolling friction", "Sliding friction", "Static friction"]),
      hint: "The name matches the movement.",
    },
    {
      n: 8, part: PQ, topic: "Friction",
      text: "The friction in the case of bodies that move on rollers is known as",
      options: ["Rolling friction", "Sliding friction", "Static friction", "Limiting friction"], key: "A",
      act: blank("Name the friction", "Drop the name in the blank.", "A body moving on rollers or wheels feels {x}.", ["Rolling friction", "Sliding friction", "Static friction", "Limiting friction"]),
      hint: "Wheels and rollers roll.",
    },
    {
      n: 9, part: PQ, topic: "Friction",
      text: "Which of the following measures are taken to reduce friction?",
      options: ["Polishing", "Streamlining", "Using ball bearing", "All the above"], key: "D",
      act: chart("Smoother and faster", "Drop Reduces friction or Increases friction on each.", ["Polishing", "Streamlining", "Using ball bearing"], ["Reduces friction", "Increases friction"], { D: "Reduces friction|Reduces friction|Reduces friction" }),
      hint: "Polish smooths surfaces, streamlining cuts drag, ball bearings swap sliding for rolling.",
    },
    {
      n: 10, part: PQ, topic: "Pressure",
      text: "Which is not a unit of pressure?",
      options: ["Pascal", "Atmosphere", "Bar", "Newton"], key: "D",
      act: sort("Units of pressure", "Put each unit in a box.", ["Unit of pressure", "Not a unit of pressure"], ["Pascal", "Atmosphere", "Bar", "Newton"], 1),
      hint: "Pressure is force per area; one of these is just a force.",
    },
    {
      n: 11, part: PQ, topic: "Buoyancy",
      text: "A mug filled with water appears to be lighter when lifted inside water, due to",
      options: ["Conservation of Momentum", "Archimedes principle", "Newton’s law", "None"], key: "B",
      act: judge("Lighter under water", "The water pushes up on the mug. Mark each.", ["Conservation of Momentum", "Archimedes principle", "Newton’s law", "None"], ["Explains it", "Does not"]),
      hint: "Upthrust equals the weight of water pushed aside.",
    },
    {
      n: 12, part: PQ, topic: "Relative density",
      text: "A block of relative density 5 is put in a liquid of density 2000 kg/m³, it will",
      options: ["Sink", "Float", "Cannot say", "Insufficient data"], key: "A",
      act: sentence("Compare the densities", "Water is 1000 kg/m³. Drop the block's density and the comparison.", "The block's density is {d} kg/m³, which is {cmp} than the liquid's 2000 kg/m³.", ["d", "cmp"], ["500", "5000", "2000", "more", "less"], { A: "5000|more", B: "500|less" }),
      hint: "Relative density 5 means 5 times as dense as water.",
    },
    {
      n: 13, part: PQ, topic: "Equations of motion",
      text: "Velocity of a particle increases from 10 m/s to 15 m/s after travelling a distance of 5 m. Its acceleration is",
      options: ["12.5 m/s²", "125 m/s²", "1.25 m/s²", "0.1 m/s²"], key: "A",
      act: sentence("Use v² − u² = 2as", "Drop v² and u².", "{v2} − {u2} = 2 × a × 5", ["v2", "u2"], ["225", "100", "15", "10", "125"], { A: "225|100" }),
      hint: "125 = 10 × a.",
    },
    {
      n: 14, part: PQ, topic: "Circular motion",
      text: "A particle is moving in a circular path of radius r. The displacement after half a circle would be",
      options: ["Zero", "2r", "2πr", "πr"], key: "B",
      act: judge("Half way round", "Displacement is the straight line from start to finish. Mark each.", ["Zero", "2r", "2πr", "πr"], ["The displacement", "Not it"]),
      hint: "Half a circle ends at the opposite end of a diameter.",
    },
    {
      n: 15, part: PQ, topic: "Circular motion",
      text: "In uniform circular motion velocity of particle is",
      options: ["Constant", "Variable in magnitude", "Variable in direction", "Both"], key: "C",
      act: chart("Round and round", "In uniform circular motion, what happens to each part of the velocity?", ["Speed", "Direction"], ["Stays the same", "Keeps changing"], { A: "Stays the same|Stays the same", B: "Keeps changing|Stays the same", C: "Stays the same|Keeps changing", D: "Keeps changing|Keeps changing" }),
      hint: "'Uniform' means the speed does not change.",
    },
    {
      n: 16, part: PQ, topic: "Graphs of motion",
      text: "Area under velocity-time graph gives",
      options: ["Displacement", "Acceleration", "Time", "Velocity"], key: "A",
      act: blank("Read the area", "Velocity × time is ... ? Drop it in.", "The area under a velocity-time graph gives the {x}.", ["Displacement", "Acceleration", "Time", "Velocity"]),
      hint: "(m/s) × s = m.",
    },
    {
      n: 17, part: PQ, topic: "Newton's third law",
      text: "Suppose you push a wall, then reaction force to this force is",
      options: ["The force applied by the wall", "Weight of the wall", "Weight of your body", "None"], key: "A",
      act: judge("Action and reaction", "The reaction acts on you, from the wall. Mark each.", ["The force applied by the wall", "Weight of the wall", "Weight of your body", "None"], ["The reaction", "Not the reaction"]),
      hint: "Action and reaction act between the same two bodies.",
    },
    {
      n: 18, part: PQ, topic: "Equations of motion",
      text: "A particle travels 100 metres after starting from rest in 10 seconds. Its acceleration is",
      options: ["2 m/s²", "4 m/s²", "1 m/s²", "20 m/s²"], key: "A",
      act: sentence("Use s = ½at²", "Drop t² into the equation.", "100 = ½ × a × {t2}", ["t2"], ["10", "100", "20"], { A: "100", D: "10" }),
      hint: "100 = 50 × a.",
    },
    {
      n: 19, part: PQ, topic: "Speed",
      text: "A particle travels with the speed of 18 km/h. Its speed in m/s is",
      options: ["5 m/s", "50 m/s", "64.8 m/s", "6.48 m/s"], key: "A",
      act: sentence("Change the units", "1 km is 1000 m and 1 h is 3600 s.", "18 km/h = 18 × {num} ÷ {den} m/s", ["num", "den"], ["1000", "3600", "60", "100"], { A: "1000|3600", C: "3600|1000" }),
      hint: "Multiply by 5/18.",
    },
    {
      n: 20, part: PQ, topic: "Graphs of motion",
      text: "Displacement-time graph of a uniformly accelerated motion is",
      options: ["Parabola", "Straight line", "An inclined line", "None"], key: "A",
      act: judge("Shape of s = ut + ½at²", "The distance grows with t². Mark each shape.", ["Parabola", "Straight line", "An inclined line", "None"], ["Its shape", "Not its shape"]),
      hint: "A t² curve bends upward.",
    },
    {
      n: 21, part: PQ, topic: "Motion under gravity",
      text: "A body is thrown vertically upward with velocity U. The greatest height to which it will rise is",
      options: ["U/g", "U²/2g", "U²/g", "U/2g"], key: "B",
      act: sentence("At the very top", "Use v² = U² − 2gh.", "At the greatest height {v}, so U² = 2gh and h = U² ÷ 2g.", ["v"], ["the speed is zero", "the speed is U", "g is zero"], { B: "the speed is zero" }),
      hint: "The body stops for a moment at the top.",
    },
  ],
});

/* ───────────── 2. Matter and mixtures ───────────── */

const matter = build({
  key: "mm",
  grade: 9,
  examId: "nso-class9-matter-mixtures",
  code: "NSO-G9-MATTER",
  title: "NSO Practice – Class 9: Matter and Mixtures",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 9 NSO practice on states of matter, liquefying gases, latent heat, mixtures and compounds, solutions, colloids and alloys. 26 questions.",
  minutesPerQuestion: 2,
  questions: [
    {
      n: 1, part: PQ, topic: "Lab observation",
      text: "Colour of copper sulphate crystal is:",
      options: ["Light blue", "Light green", "Light brown", "Light yellow"], key: "A",
      act: judge("Look at the crystal", "Mark each colour.", ["Light blue", "Light green", "Light brown", "Light yellow"], ["Its colour", "Not its colour"]),
      hint: "Hydrated copper sulphate is called blue vitriol.",
    },
    {
      n: 2, part: PQ, topic: "Separating air",
      text: "When liquid air is heated then out of argon, nitrogen and oxygen:",
      options: ["Nitrogen evaporates first, then argon, then oxygen.", "Oxygen evaporates first, then argon, then nitrogen.", "Argon evaporates first, then oxygen, then nitrogen.", "Nitrogen evaporates first, then oxygen, then argon."], key: "A",
      act: sentence("Lowest boiling point first", "Boiling points: nitrogen −196 °C, argon −186 °C, oxygen −183 °C. Drop the first two gases to boil off.", "{first} evaporates first, then {second}.", ["first", "second"], ["Nitrogen", "Argon", "Oxygen"], { A: "Nitrogen|Argon", B: "Oxygen|Argon", C: "Argon|Oxygen", D: "Nitrogen|Oxygen" }),
      hint: "Argon boils between nitrogen and oxygen.",
    },
    {
      n: 3, part: PQ, topic: "Lab observation",
      text: "Carbon disulphide at room temperature is a:",
      options: ["Coloured gas", "Colourless gas", "Colourless liquid", "Coloured liquid"], key: "C",
      act: chart("Describe the bottle", "Drop a colour and a state.", ["Colour", "State"], ["Colourless", "Coloured", "Gas", "Liquid"], { A: "Coloured|Gas", B: "Colourless|Gas", C: "Colourless|Liquid", D: "Coloured|Liquid" }),
      hint: "It is kept in a stoppered bottle as a clear liquid.",
    },
    {
      n: 4, part: PQ, topic: "Mixtures and compounds",
      text: "When we start heating a mixture of sulphur powder and iron filings, the first thing we would observe is that:",
      options: ["Iron filings start melting", "Sulphur starts melting", "Mixture becomes red hot", "Mixture evaporates"], key: "B",
      act: judge("First sign of heat", "Sulphur melts near 115 °C; iron needs over 1500 °C. Mark each.", ["Iron filings start melting", "Sulphur starts melting", "Mixture becomes red hot", "Mixture evaporates"], ["Happens first", "Not first"]),
      hint: "The lower melting point goes first.",
    },
    {
      n: 5, part: PQ, topic: "Lab safety",
      text: "Flame should not be brought near carbon disulphide while working with it because carbon disulphide:",
      options: ["Is supporter of combustion", "Dissolves sulphur", "Is highly inflammable", "Is highly non-inflammable."], key: "C",
      act: judge("Keep the flame away", "Mark each: is it why a flame is dangerous?", ["Is supporter of combustion", "Dissolves sulphur", "Is highly inflammable", "Is highly non-inflammable."], ["The reason", "Not the reason"]),
      hint: "Its vapour catches fire very easily.",
    },
    {
      n: 6, part: PQ, topic: "Chemical change",
      text: "The correct observation when you mix barium chloride solution with sodium sulphate solution is that:",
      options: ["A white precipitate is formed after some time.", "A yellow precipitate is formed after some time.", "A white precipitate is formed instantaneously.", "A yellow precipitate is formed instantaneously."], key: "C",
      act: chart("Watch the test tube", "Drop the colour of the precipitate and when it forms.", ["Colour", "When"], ["White", "Yellow", "Instantly", "After some time"], { A: "White|After some time", B: "Yellow|After some time", C: "White|Instantly", D: "Yellow|Instantly" }),
      hint: "Barium sulphate forms at once as a white solid.",
    },
    {
      n: 7, part: PQ, topic: "States of matter",
      text: "The property of flow is unique to fluids. Which one of the following is correct?",
      options: ["Only gases behave like fluids.", "Gases and solids behave like fluids.", "Gases and liquids behave like fluids.", "Only liquids are fluids."], key: "C",
      act: chart("Which ones flow?", "Drop Flow or Do not flow on each state.", ["Solids", "Liquids", "Gases"], ["Flow", "Do not flow"], { A: "Do not flow|Do not flow|Flow", B: "Flow|Do not flow|Flow", C: "Do not flow|Flow|Flow", D: "Do not flow|Flow|Do not flow" }),
      hint: "Water and air both flow.",
    },
    {
      n: 8, part: PQ, topic: "States of matter",
      text: "Large amount of a gas can be put into a small metallic cylinder due to the property of gas known as:",
      options: ["Evaporation", "Compressibility", "Sublimation", "Solidification"], key: "B",
      act: blank("Squeeze it in", "Drop the property in the blank.", "Gas particles are far apart, so a gas can be squeezed. This is called {x}.", ["Evaporation", "Compressibility", "Sublimation", "Solidification"]),
      hint: "LPG and CNG cylinders rely on it.",
    },
    {
      n: 9, part: PQ, topic: "Liquefying gases",
      text: "Gases can best be liquefied by:",
      options: ["Increasing pressure", "Decreasing temperature", "Increasing pressure and decreasing temperature", "Decreasing pressure"], key: "C",
      act: chart("Turn gas to liquid", "Bring the particles close together. What would you do to each?", ["Pressure", "Temperature"], ["Increase", "Decrease", "Keep the same"], { A: "Increase|Keep the same", B: "Keep the same|Decrease", C: "Increase|Decrease", D: "Decrease|Keep the same" }),
      hint: "Squeeze them and slow them down.",
    },
    {
      n: 10, part: PQ, topic: "Latent heat",
      text: "The quantity of heat (in joules) required to convert one kilogram of a liquid at its boiling point into vapour at atmospheric pressure is called:",
      options: ["Specific heat", "Heat capacity", "Latent heat of melting", "Latent heat of vaporization"], key: "D",
      act: blank("Name the heat", "Drop the name in the blank.", "Heat that turns 1 kg of boiling liquid into vapour, with no rise in temperature, is the {x}.", ["Specific heat", "Heat capacity", "Latent heat of melting", "Latent heat of vaporization"]),
      hint: "Liquid → vapour is vaporisation.",
    },
    {
      n: 11, part: PQ, topic: "Mixtures and compounds",
      text: "Which of the following is not a compound?",
      options: ["Sugar", "Sand", "Glucose", "Silica"], key: "B",
      act: sort("Compound or mixture?", "Put each one in a box.", ["Compound", "Mixture"], ["Sugar", "Sand", "Glucose", "Silica"], 1),
      hint: "Silica is silicon dioxide. Sand is mostly silica with other bits.",
    },
    {
      n: 12, part: PQ, topic: "Colloids",
      text: "Which of the following is an example of colloidal solution?",
      options: ["Blood", "Dust", "Sea water", "Tincture of iodine"], key: "A",
      act: sort("Colloid or not?", "Put each one in a box.", ["Colloid", "Not a colloid"], ["Blood", "Dust", "Sea water", "Tincture of iodine"], 0),
      hint: "Sea water and tincture of iodine are true solutions.",
    },
    {
      n: 13, part: PQ, topic: "Colloids",
      text: "The light is ______ on passing light through a colloidal solution.",
      options: ["Absorbed", "Reflected", "Scattered", "Transmitted unchanged"], key: "C",
      act: blank("The Tyndall effect", "The beam's path shows up in a colloid. Drop the word in.", "In a colloid the particles {x} the light, so you can see the beam.", ["Absorbed", "Reflected", "Scattered", "Transmitted unchanged"]),
      hint: "Like sunlight through a dusty room.",
    },
    {
      n: 14, part: PQ, topic: "Mixtures",
      text: "Which of the following is a homogeneous mixture?",
      options: ["Soda water", "Milk", "Ink", "Soil"], key: "A",
      act: sort("Same all through?", "Put each one in a box.", ["Homogeneous", "Heterogeneous"], ["Soda water", "Milk", "Ink", "Soil"], 0),
      hint: "Milk and ink are colloids; soil has visible bits.",
    },
    {
      n: 15, part: PQ, topic: "Solutions",
      text: "Sulphur is soluble in:",
      options: ["Water", "Ethanol", "Carbon disulphide", "Benzene"], key: "C",
      act: judge("Dissolve the sulphur", "In the school lab, which liquid is used to dissolve sulphur? Mark each.", ["Water", "Ethanol", "Carbon disulphide", "Benzene"], ["The lab solvent", "Not it"]),
      hint: "It is the same liquid you must keep away from flames.",
    },
    {
      n: 16, part: PQ, topic: "Sublimation",
      text: "Which of the following is a sublimate?",
      options: ["Iodine", "Common salt", "Wax", "Sand"], key: "A",
      act: sort("Solid straight to vapour", "Put each one in a box.", ["Sublimes on heating", "Melts or stays solid"], ["Iodine", "Common salt", "Wax", "Sand"], 0),
      hint: "It gives violet vapour when warmed.",
    },
    {
      n: 17, part: PQ, topic: "Mixtures",
      text: "Which of the following is not a heterogeneous mixture?",
      options: ["Soil", "Blood", "Dirt", "Saline water"], key: "D",
      act: sort("Same all through?", "Put each one in a box.", ["Heterogeneous", "Homogeneous"], ["Soil", "Blood", "Dirt", "Saline water"], 1),
      hint: "Salt dissolves completely in water.",
    },
    {
      n: 18, part: PQ, topic: "Solutions",
      text: "Which gas is present in aerated soft drinks?",
      options: ["Nitrogen", "Carbon dioxide", "Carbon monoxide", "Hydrogen"], key: "B",
      act: blank("The fizz", "Drop the gas in the blank.", "The bubbles in a soft drink are {x} dissolved under pressure.", ["Nitrogen", "Carbon dioxide", "Carbon monoxide", "Hydrogen"]),
      hint: "The same gas turns lime water milky.",
    },
    {
      n: 19, part: PQ, topic: "Elements",
      text: "Which of the following is not a metalloid?",
      options: ["Boron", "Silicon", "Copper", "Germanium"], key: "C",
      act: sort("Metal or metalloid?", "Put each element in a box.", ["Metalloid", "Metal"], ["Boron", "Silicon", "Copper", "Germanium"], 1),
      hint: "One of these is used for electric wires.",
    },
    {
      n: 20, part: PQ, topic: "Colloids",
      text: "Which of the following is an emulsion?",
      options: ["Cheese", "Milk", "Curd", "Smoke"], key: "B",
      act: sort("Liquid in liquid", "An emulsion is a liquid spread through another liquid. Put each one in a box.", ["Emulsion", "Something else"], ["Cheese", "Milk", "Curd", "Smoke"], 0),
      hint: "Cheese and curd are gels; smoke is solid in gas.",
    },
    {
      n: 21, part: PQ, topic: "Colloids",
      text: "In a foam, which of the following is a dispersed phase?",
      options: ["Solid", "Liquid", "Gas", "None of these"], key: "C",
      act: blank("Inside the bubbles", "Drop the phase in the blank.", "In shaving foam, tiny bubbles of {x} are spread through a liquid.", ["Solid", "Liquid", "Gas", "None of these"]),
      hint: "What fills a bubble?",
    },
    {
      n: 22, part: PQ, topic: "Colloids",
      text: "Which of the following is not a gel?",
      options: ["Butter", "Cheese", "Curd", "Ink"], key: "D",
      act: sort("Gel or not?", "A gel is a liquid held in a solid. Put each one in a box.", ["Gel", "Not a gel"], ["Butter", "Cheese", "Curd", "Ink"], 1),
      hint: "One of these pours easily.",
    },
    {
      n: 23, part: PQ, topic: "Mixtures",
      text: "Which of the following is a binary mixture?",
      options: ["Air", "Soft drinks", "Blood", "Saline solution"], key: "D",
      act: judge("Just two parts", "A binary mixture has exactly two components. Mark each.", ["Air", "Soft drinks", "Blood", "Saline solution"], ["Two parts", "More than two"]),
      hint: "Salt + water.",
    },
    {
      n: 24, part: PQ, topic: "Alloys",
      text: "Alloy is a mixture of:",
      options: ["Solid and Liquid", "Liquid and Solid", "Solid and Solid", "Liquid and gas"], key: "C",
      act: chart("Make brass", "Brass is copper with zinc. Drop the state of each part.", ["Copper", "Zinc"], ["Solid", "Liquid", "Gas"], { A: "Solid|Liquid", B: "Liquid|Solid", C: "Solid|Solid", D: "Liquid|Gas" }),
      hint: "Both are metals at room temperature.",
    },
    {
      n: 25, part: PQ, topic: "Metals",
      text: "Which of the following is the most malleable metal?",
      options: ["Gold", "Silver", "Aluminium", "Copper"], key: "A",
      act: judge("Beat it thin", "Which metal can be beaten into the thinnest sheets? Mark each.", ["Gold", "Silver", "Aluminium", "Copper"], ["The most malleable", "Not the most"]),
      hint: "It is beaten into leaf for sweets and temples.",
    },
    {
      n: 26, part: PQ, topic: "Alloys",
      text: "Amalgam is a mixture of a metal and:",
      options: ["Water", "Alcohol", "Mercury", "Benzene"], key: "C",
      act: blank("Dental filling", "Drop the word in the blank.", "An amalgam is any alloy of a metal with {x}.", ["Water", "Alcohol", "Mercury", "Benzene"]),
      hint: "The only metal that is liquid at room temperature.",
    },
  ],
});

/* ───────────── 3. Cells and food tests ───────────── */

const CHEEK = ["(i) Scrape the cheek", "(ii) Add glycerin", "(iii) Add methylene blue", "(iv) Rinse the mouth"];
const cells = build({
  key: "cl",
  grade: 9,
  examId: "nso-class9-cells-food-tests",
  code: "NSO-G9-CELLS",
  title: "NSO Practice – Class 9: Cells and Food Tests",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 9 NSO practice on preparing and viewing cell mounts, parts of the cell, osmosis, the starch test and food adulteration. 20 questions.",
  minutesPerQuestion: 2,
  questions: [
    {
      n: 1, part: PQ, topic: "Cell mounts",
      text: "Which stain is used to colour the cell walls and nuclei of an onion peel mount pink-red?",
      options: ["Safranin", "Methylene blue", "Iodine", "None of the above"], key: "A",
      act: blank("Stain the peel", "Drop the stain in the blank.", "Onion peel cells are stained red with {x}; methylene blue is for cheek cells.", ["Safranin", "Methylene blue", "Iodine", "None of the above"]),
      hint: "It turns the cell walls pink-red.",
    },
    {
      n: 2, part: PQ, topic: "Microscope",
      text: "Cells are focused in microscope first in:",
      options: ["100X", "40X", "10X", "None of the above"], key: "C",
      act: blank("Find the cells", "Drop the lens in the blank.", "Always find and focus the cells first with the lowest power, {x}.", ["100X", "40X", "10X", "None of the above"]),
      hint: "Low power shows the widest view.",
    },
    {
      n: 3, part: PQ, topic: "Cell structure",
      text: "While observing a mount of onion peel under a microscope, cytoplasm is seen:",
      options: ["Inside the nucleus", "Inside the cell wall but outside nucleus", "Outside the cell wall", "Not seen at all"], key: "B",
      act: judge("Where is it?", "Mark each place.", ["Inside the nucleus", "Inside the cell wall but outside nucleus", "Outside the cell wall", "Not seen at all"], ["Cytoplasm is here", "Not here"]),
      hint: "Cytoplasm fills the cell around the nucleus.",
    },
    {
      n: 4, part: PQ, topic: "Cell structure",
      text: "The plant cell excluding cell wall is known as:",
      options: ["Protoplasm", "Protoplast", "Cytoplasm", "None of the above"], key: "B",
      act: blank("Name the part", "Drop the word in the blank.", "Everything inside the cell wall, membrane and all, is the {x}.", ["Protoplasm", "Protoplast", "Cytoplasm", "None of the above"]),
      hint: "Protoplasm is the living substance; this is the whole living unit.",
    },
    {
      n: 5, part: PQ, topic: "Cell structure",
      text: "The membrane surrounding the vacuole of a plant cell is called:",
      options: ["Plasma membrane", "Cell wall", "Tonoplast", "Nuclear membrane"], key: "C",
      act: blank("Name the membrane", "Drop the word in the blank.", "The vacuole is wrapped in a membrane called the {x}.", ["Plasma membrane", "Cell wall", "Tonoplast", "Nuclear membrane"]),
      hint: "Tono- as in tone or pressure of the vacuole.",
    },
    {
      n: 6, part: PQ, topic: "Cell mounts",
      text: "When a living cell is placed in concentrated glycerin:",
      options: ["Endosmosis takes place", "Exosmosis takes place", "Neither exosmosis nor endosmosis takes place", "None of the above"], key: "B",
      act: judge("Which way does water go?", "Concentrated glycerin has less water in it than the cell. Mark each.", ["Endosmosis takes place", "Exosmosis takes place", "Neither exosmosis nor endosmosis takes place", "None of the above"]),
      hint: "Water moves from where there is more of it to where there is less.",
    },
    {
      n: 7, part: PQ, topic: "Cell mounts",
      text: "Given below are four operations for preparing a temporary mount of human cheek cells:\n(i) Taking scraping from inner side of the cheek and spreading it on a clean slide.\n(ii) Putting a drop of glycerin on the material.\n(iii) Adding two or three drops of methylene blue.\n(iv) Rinsing the mouth with fresh water and disinfectant solution.\nThe correct sequence is:",
      options: ["i – ii – iii – iv", "iv – i – iii – ii", "iv – i – ii – iii", "i – iii – ii – iv"], key: "B",
      act: chart("Make the slide", "Drop each step in order.", ["Step 1", "Step 2", "Step 3", "Step 4"], CHEEK, {
        A: CHEEK.join("|"), B: [CHEEK[3], CHEEK[0], CHEEK[2], CHEEK[1]].join("|"), C: [CHEEK[3], CHEEK[0], CHEEK[1], CHEEK[2]].join("|"), D: [CHEEK[0], CHEEK[2], CHEEK[1], CHEEK[3]].join("|"),
      }),
      hint: "Clean first, scrape, stain, then glycerin.",
    },
    {
      n: 8, part: PQ, topic: "Cell structure",
      text: "Which one of the following cell constituents cannot be seen while observing a human cheek cell?",
      options: ["Nucleus", "Cell wall", "Cytoplasm", "None of the above"], key: "B",
      act: sort3("Look at a cheek cell", "Put each part in a box.", ["Seen in a cheek cell", "Not there"], ["Nucleus", "Cell wall", "Cytoplasm"], 1),
      hint: "Animal cells have only a membrane.",
    },
    {
      n: 9, part: PQ, topic: "Plant and animal cells",
      text: "Which of the following statements is false?",
      options: ["Definite shape of cell is seen in animals.", "Plant cells have cell wall.", "Plant cells have a definite shape due to the cell wall.", "Animal cells do not have cell wall."], key: "A",
      act: judge("Plant or animal?", "Mark each statement true or false.", ["Definite shape of cell is seen in animals.", "Plant cells have cell wall.", "Plant cells have a definite shape due to the cell wall.", "Animal cells do not have cell wall."], ["True", "False"], true),
      hint: "Without a wall, a cell's shape can change.",
    },
    {
      n: 10, part: PQ, topic: "Cheek cells",
      text: "Cheek cells:",
      options: ["Have large intercellular space", "Have no intercellular space", "Have lignified space", "Have space filled with pectin"], key: "B",
      act: judge("A lining of cells", "Cheek cells form a flat lining, like floor tiles. Mark each.", ["Have large intercellular space", "Have no intercellular space", "Have lignified space", "Have space filled with pectin"]),
      hint: "Lining cells sit tightly side by side.",
    },
    {
      n: 11, part: PQ, topic: "Cell processes",
      text: "Amoeba acquires its food through a process, termed as",
      options: ["Exocytosis", "Endocytosis", "Plasmolysis", "Exocytosis and endocytosis"], key: "B",
      act: blank("Amoeba eats", "Drop the word in the blank.", "Amoeba wraps its flexible membrane round food and takes it in. This is {x}.", ["Exocytosis", "Endocytosis", "Plasmolysis", "Exocytosis and endocytosis"]),
      hint: "Endo- means into.",
    },
    {
      n: 12, part: PQ, topic: "Osmosis",
      text: "A cell swells up if:",
      options: ["The concentration of water molecules in the cell is higher than the concentration of water molecules in surrounding medium.", "The concentration of water molecules in surrounding medium is higher than water molecule concentration in the cell.", "The concentration of water molecules is same in the cell and in the surrounding medium.", "Concentration of water molecules does not matter."], key: "B",
      act: chart("Where does water go?", "Water moves from where there is more of it to where there is less. For the cell to swell, drop More or Less.", ["Water outside the cell", "Water inside the cell"], ["More", "Less", "Same"], { A: "Less|More", B: "More|Less", C: "Same|Same" }),
      hint: "Water has to move into the cell.",
    },
    {
      n: 13, part: PQ, topic: "Cell organelles",
      text: "Which of the following are covered by a single membrane?",
      options: ["Mitochondria", "Vacuole", "Lysosome", "Both vacuole and lysosome"], key: "D",
      act: clues("Count the membranes", "Tick every clue that fits each option.", ["Everything it names has a single membrane", "It names every single-membrane organelle in the list"], ["Mitochondria", "Vacuole", "Lysosome", "Both vacuole and lysosome"]),
      hint: "Mitochondria and plastids have two membranes.",
    },
    {
      n: 14, part: PQ, topic: "Starch test",
      text: "Starch solution gives blue colour with iodine solution. What will happen if the blue colour starch solution is boiled?",
      options: ["Blue colour disappears", "A brick red colour appears", "No change", "Blue colour becomes dark"], key: "A",
      act: judge("Heat the blue", "Mark each statement true or false.", ["Blue colour disappears", "A brick red colour appears", "No change", "Blue colour becomes dark"]),
      hint: "The blue comes back when it cools.",
    },
    {
      n: 15, part: PQ, topic: "Starch test",
      text: "Which food sample has the most starch, so gives the clearest starch test?",
      options: ["Grape", "Coconut", "Gram seed", "Potato"], key: "D",
      act: judge("Pick the sample", "Which one is best for showing starch? Mark each.", ["Grape", "Coconut", "Gram seed", "Potato"], ["Best for starch", "Not the best"]),
      hint: "Grapes are sugar, coconut is fat, gram is rich in protein.",
    },
    {
      n: 16, part: PQ, topic: "Starch test",
      text: "Iodine gives blue black colour with:",
      options: ["Protein", "Oil", "Starch", "Sucrose"], key: "C",
      act: chart("Drop of iodine", "Drop the colour iodine gives with each.", ["Protein", "Oil", "Starch", "Sucrose"], ["Blue-black", "No blue-black"], { A: "Blue-black|No blue-black|No blue-black|No blue-black", B: "No blue-black|Blue-black|No blue-black|No blue-black", C: "No blue-black|No blue-black|Blue-black|No blue-black", D: "No blue-black|No blue-black|No blue-black|Blue-black" }),
      hint: "It is the test for one food only.",
    },
    {
      n: 17, part: PQ, topic: "Adulteration",
      text: "Metanil yellow, an adulterant used in arhar dal, is basically",
      options: ["An acid", "A detergent", "A dye", "None of the above"], key: "C",
      act: blank("Too bright to be true", "Drop the word in the blank.", "Metanil yellow is {x} added to make dal look bright.", ["An acid", "A detergent", "A dye", "None of the above"]),
      hint: "It is a colouring.",
    },
    {
      n: 18, part: PQ, topic: "Cell mounts",
      text: "Cover slip should be gently placed on the slide to avoid:",
      options: ["Crushing of the material", "Entry of air bubbles", "Oozing of stain", "Breaking, as it is made of glass"], key: "B",
      act: judge("Lower it slowly", "Lower the cover slip with a needle at an angle. Mark each: is it the main reason?", ["Crushing of the material", "Entry of air bubbles", "Oozing of stain", "Breaking, as it is made of glass"], ["The reason", "Not the reason"]),
      hint: "Bubbles look like cells and spoil the view.",
    },
    {
      n: 19, part: PQ, topic: "Adulteration",
      text: "Adulterated arhar dal is plain yellow in colour due to",
      options: ["Turmeric", "Sulphur powder", "Metanil yellow", "Chrome yellow"], key: "C",
      act: blank("Test the dal", "Drop the word in the blank.", "A few drops of HCl turn adulterated dal pink, showing {x}.", ["Turmeric", "Sulphur powder", "Metanil yellow", "Chrome yellow"]),
      hint: "The same dye as Q17.",
    },
    {
      n: 20, part: PQ, topic: "Onion peel",
      text: "Some characteristics of onion peel cells are:",
      options: ["Cell wall is present", "Only one nucleus is present", "Intercellular spaces are not there", "All of the above"], key: "D",
      act: chart("Under the lens", "Drop True or Not true on each.", ["Cell wall is present", "Only one nucleus is present", "Intercellular spaces are not there"], ["True", "Not true"], { D: "True|True|True" }),
      hint: "Onion peel cells sit like bricks, each with one nucleus.",
    },
  ],
});

/* ───────────── 4. Tissues (written from the notes) ───────────── */

const tissues = build({
  key: "ts",
  grade: 9,
  examId: "nso-class9-tissues",
  code: "NSO-G9-TISSUES",
  title: "NSO Practice – Class 9: Tissues",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 9 NSO practice on plant tissues: meristems, parenchyma, collenchyma and sclerenchyma, xylem and phloem, and cork. 10 questions.",
  minutesPerQuestion: 2,
  questions: [
    {
      n: 1, part: PQ, topic: "Tissues",
      text: "The term 'tissue' was given by",
      options: ["Bichat", "Robert Hooke", "Leeuwenhoek", "Robert Brown"], key: "A",
      act: blank("Who named it?", "Drop the name in the blank.", "The word 'tissue' was first used by {x}.", ["Bichat", "Robert Hooke", "Leeuwenhoek", "Robert Brown"]),
      hint: "Hooke named the cell; Brown found the nucleus.",
    },
    {
      n: 2, part: PQ, topic: "Meristematic tissue",
      text: "Which meristem is found at the base of internodes and helps the stem grow longer, as in grasses and bamboo?",
      options: ["Apical meristem", "Intercalary meristem", "Lateral meristem", "Cork cambium"], key: "B",
      act: chart("Where meristems sit", "Drop each meristem on its place in the plant.", ["Tips of root and shoot", "Base of internodes", "Sides of stem and root"], ["Apical", "Intercalary", "Lateral"], { B: "Apical|Intercalary|Lateral" }),
      hint: "Inter- means between: between the nodes.",
    },
    {
      n: 3, part: PQ, topic: "Simple permanent tissue",
      text: "Collenchyma cells are irregularly thickened at the corners due to the deposition of",
      options: ["Lignin", "Suberin", "Cellulose and pectin", "Cutin"], key: "C",
      act: blank("Flexible but strong", "Drop the word in the blank.", "Collenchyma walls are thick at the corners because of {x}, so stems bend without breaking.", ["Lignin", "Suberin", "Cellulose and pectin", "Cutin"]),
      hint: "Lignin is in sclerenchyma; suberin is in cork.",
    },
    {
      n: 4, part: PQ, topic: "Simple permanent tissue",
      text: "Which tissue provides buoyancy to aquatic plants?",
      options: ["Chlorenchyma", "Aerenchyma", "Collenchyma", "Sclerenchyma"], key: "B",
      act: sort("Help it float", "Put each tissue in a box.", ["Has large air cavities to float", "Something else"], ["Chlorenchyma", "Aerenchyma", "Collenchyma", "Sclerenchyma"], 0),
      hint: "Aer- means air.",
    },
    {
      n: 5, part: PQ, topic: "Xylem",
      text: "Which of the following elements of xylem is living?",
      options: ["Tracheids", "Vessels", "Xylem fibres", "Xylem parenchyma"], key: "D",
      act: sort("Living or dead?", "Put each part of xylem in a box.", ["Living", "Dead"], ["Tracheids", "Vessels", "Xylem fibres", "Xylem parenchyma"], 0),
      hint: "Parenchyma is the basic living tissue.",
    },
    {
      n: 6, part: PQ, topic: "Simple permanent tissue",
      text: "Which statement about sclerenchyma is correct?",
      options: ["Its cells are living with thin walls.", "Its cell walls are thick due to lignin and the cells are dead.", "Its cells have large intercellular spaces.", "It allows easy bending of tendrils."], key: "B",
      act: judge("Hard and stiff", "Mark each statement true or false for sclerenchyma.", ["Its cells are living with thin walls.", "Its cell walls are thick due to lignin and the cells are dead.", "Its cells have large intercellular spaces.", "It allows easy bending of tendrils."]),
      hint: "It makes the husk of a coconut hard.",
    },
    {
      n: 7, part: PQ, topic: "Phloem",
      text: "Phloem is made of sieve tubes, companion cells, phloem parenchyma and phloem fibres. Which of these is dead?",
      options: ["Sieve tubes", "Companion cells", "Phloem parenchyma", "Phloem fibres"], key: "D",
      act: sort("Living or dead?", "Put each part of phloem in a box.", ["Living", "Dead"], ["Sieve tubes", "Companion cells", "Phloem parenchyma", "Phloem fibres"], 1),
      hint: "Fibres are sclerenchyma cells.",
    },
    {
      n: 8, part: PQ, topic: "Xylem and phloem",
      text: "Water moves in xylem ______ and food moves in phloem ______.",
      options: ["one way; both ways", "both ways; one way", "both ways; both ways", "one way; one way"], key: "A",
      act: chart("Which way?", "Drop One way or Both ways on each tissue.", ["Xylem", "Phloem"], ["One way", "Both ways"], { A: "One way|Both ways", B: "Both ways|One way", C: "Both ways|Both ways", D: "One way|One way" }),
      hint: "Water only goes up from the roots; food goes wherever it is needed.",
    },
    {
      n: 9, part: PQ, topic: "Protective tissue",
      text: "Cork cells do not let water through because their walls contain",
      options: ["Lignin", "Pectin", "Suberin", "Cellulose"], key: "C",
      act: blank("Waterproof bark", "Drop the word in the blank.", "A fatty substance called {x} in cork cell walls keeps water out.", ["Lignin", "Pectin", "Suberin", "Cellulose"]),
      hint: "That is why cork stoppers seal bottles.",
    },
    {
      n: 10, part: PQ, topic: "Meristematic tissue",
      text: "Read the statements about meristematic tissue.\n(i) Its cells divide actively.\n(ii) Its cells have large vacuoles.\n(iii) Its cells are compactly packed with no intercellular space.\n(iv) Its cells have thick walls.\nWhich are correct?",
      options: ["(i) and (ii) only", "(i) and (iii) only", "(ii) and (iv) only", "(i), (iii) and (iv) only"], key: "B",
      act: falseSet("Young dividing cells", "Mark each statement true or false.", [
        ["i", "(i) Its cells divide actively."],
        ["ii", "(ii) Its cells have large vacuoles."],
        ["iii", "(iii) Its cells are compactly packed with no intercellular space."],
        ["iv", "(iv) Its cells have thick walls."],
      ], { A: "iii,iv", B: "ii,iv", C: "i,iii", D: "ii" }),
      hint: "Meristem cells have thin walls, dense cytoplasm and no vacuoles.",
    },
  ],
});

export const NSO9_PAPERS = [physics, matter, cells, tissues];
export const NSO9_QUESTIONS: Question[] = NSO9_PAPERS.flatMap((p) => p.questions);
export const NSO9_EXAMS: Exam[] = NSO9_PAPERS.map((p) => p.exam);
