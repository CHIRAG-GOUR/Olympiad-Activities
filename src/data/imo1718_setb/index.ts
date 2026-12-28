import { Question } from "@/types/question";
import { Exam } from "@/types/exam";

/**
 * SOF International Mathematics Olympiad 2017-18 · Class 6 · Set B · Level 1
 * Transcribed from "Question Paper VI Imo - 4.pdf"; figures are cropped from the scan into public/papers/imo4.
 *
 * "Answer ket VI Imo - 4.pdf" does not belong to this paper (Q3, Q7, Q10, Q11, Q13, Q14, Q16 … all disagree
 * with what the questions ask), so every answer below is worked out from the paper itself. The supplied
 * letter is kept as answerAudit.sourceAnswer, and each question is flagged for a teacher's review.
 * Q22: no printed option was in ascending order (Q 3/8 < R 1/2 < S 4/7 < P 2/3), so option A is corrected.
 */

export const IMO1718_SETB_KEY =
  "BCAAABCDAB" + "DACCCACCCA" + "DACCDCAADC" + "CCCAABBBAA" + "ABCBDDBAAC";
/** The letters in "Answer ket VI Imo - 4.pdf" — a different paper's key, kept only for the audit trail. */
const SUPPLIED_KEY = "DADBCAABDCBADDCDBCDDCBCDCCBCBDDBCCACBADCABDBBDAACD";

/** Figure questions whose reading is less certain than plain arithmetic. */
const REVIEW: Record<number, string> = {
  1: "Odd figures: the line is on top, the hanging item is new and the stem item moves to the right end (= becomes ||). B is the only option with a new hanging shape; A repeats the square.",
  22: "Printed options had no ascending order: Q = 3/8, R = 1/2, S = 4/7, P = 2/3. Option A was printed as \"Q, P, S, R\" and is corrected to \"Q, R, S, P\".",
  29: "Each attached triangle adds its own side: 48 + 3 × (8 + 4 + 2) = 90 units, which is not printed, so D (None of these).",
};

type Section = "Logical Reasoning" | "Mathematical Reasoning" | "Everyday Mathematics" | "Achievers Section";
const sectionOf = (n: number): Section => (n <= 15 ? "Logical Reasoning" : n <= 35 ? "Mathematical Reasoning" : n <= 45 ? "Everyday Mathematics" : "Achievers Section");

function q(n: number, topic: string, questionText: string, options: [string, string, string, string], customConfig: Record<string, unknown> = {}): Question {
  const nn = String(n).padStart(2, "0");
  return {
    id: `imo1718_b_q${nn}`,
    questionId: `IMO1718_B-Q${nn}`,
    subjectId: "sub_mathematics",
    subjectName: "Mathematics",
    grade: 6,
    section: sectionOf(n),
    chapter: sectionOf(n),
    topic,
    difficulty: n > 45 ? "ACHIEVER" : "MEDIUM",
    questionType: "MULTIPLE_CHOICE",
    questionText,
    marks: n > 45 ? 3 : 1,
    negativeMarks: 0,
    version: 1,
    status: "Published",
    createdAt: "2026-12-28T00:00:00Z",
    updatedAt: "2026-12-28T00:00:00Z",
    multipleChoiceConfig: {
      options: (["A", "B", "C", "D"] as const).map((id, i) => ({ id, text: options[i] })),
      correctOptionId: IMO1718_SETB_KEY[n - 1],
      layout: "list",
    },
    customConfig: {
      paper: "SOF IMO 2017-18 Class 6 Set B",
      examId: "imo-2017-18-class-6-set-b",
      questionNumber: n,
      answerAudit: {
        sourceAnswer: SUPPLIED_KEY[n - 1],
        semanticValidation: REVIEW[n] ? "REVIEW_REQUIRED" : "VALID_WITH_NOTE",
        reason: REVIEW[n] ?? "The supplied answer key belongs to a different paper; this answer is worked out from the question.",
      },
      ...customConfig,
    },
  } as Question;
}

const F = (n: string) => ({ src: `/papers/imo4/${n}.png` });
const figOpts = (n: string) => Object.fromEntries(["A", "B", "C", "D"].map((k) => [k, F(`${n}${k}`)]));
const dial = (hint: string, extra: Record<string, unknown> = {}) => ({ lab: { mode: "dial", hints: [hint], ...extra } });
const tile = (template: string, hint: string, extra: Record<string, unknown> = {}) => ({ lab: { mode: "tile", template, hints: [hint], ...extra } });
const fig = (n: string, slot: string, hint: string, stem = true) => ({ lab: { mode: "figure", ...(stem ? { fig: F(n) } : {}), opts: figOpts(n), slot, hints: [hint] } });
const truth = (statements: string[], map: Record<string, string>, hint: string, extra: Record<string, unknown> = {}) => ({ lab: { mode: "truth", statements, map, hints: [hint], ...extra } });
/** One-statement-per-option questions: exactly one option is true. */
const oneTrue = (o: string[], hint: string) => truth(o, { TFFF: "A", FTFF: "B", FFTF: "C", FFFT: "D" }, hint);

type Four = [string, string, string, string];
const S17: Four = ["The product of two negative integers is always less than both the integers.", "The additive inverse of a negative integer is negative.", "Multiplicative inverse of 5 is 1/5.", "The difference between an integer and its additive inverse is always odd."];
const S23: Four = ["Twelve and thirty nine thousandths = 12.420", "Four and forty hundredths = 4.004", "Sixteen and two tenths = 16.2", "Eight and five hundredths = 80.50"];
const S27: Four = ["A is cooler than B.", "B is cooler than A.", "There is a difference of 2 °C in the temperature.", "The temperature at A is 4 °C higher than that at B."];
const S48 = ["A fraction is said to be in simplest form if its numerator and denominator have no common factor other than 1.", "5/9 is greater than 4/5.", "Fractions can't be represented on the number line.", "In the place value of decimals, as we go from left to right, the multiplying factor becomes 1/10 of the previous factor."];

export const IMO1718_SETB_QUESTIONS: Question[] = [
  // ── Logical Reasoning ──
  q(1, "Series", "Select a figure from the options which will continue the same series as established by the Problem Figures.", ["Figure A", "Figure B", "Figure C", "Figure D"], fig("q01", "Next figure", "Watch where each piece moves: the hanging piece, the stem piece and the piece at the end of the line.")),
  q(2, "Counting Figures", "Count the number of triangles in the given figure.", ["10", "12", "14", "16"], { lab: { mode: "count", what: "triangle", fig: F("q02"), hints: ["Count the small triangles first, then the ones made of two or more pieces."] } }),
  q(3, "Number Ranking", "If the digits of the following numbers are reversed and then the numbers are arranged in ascending order, then what will be the middle digit of the middle number?\n254  439  671  894  958", ["9", "5", "3", "7"], dial("Reverse each number, arrange them, then read the middle number's middle digit.")),
  q(4, "Missing Number", "Find the missing number, if same rule is followed in all the three figures.", ["39", "26", "35", "25"], dial("Try multiplying the three outer numbers together.", { fig: F("q04") })),
  q(5, "Water Images", "Select the CORRECT water image of the given combination of letters.\nCOMBINATION", ["Image A", "Image B", "Image C", "Image D"], fig("q05", "Water image", "A water image flips top and bottom; the order of the letters stays the same.", false)),
  q(6, "Embedded Figures", "Select a figure from the options in which Fig. (X) is exactly embedded as one of its parts.", ["Figure A", "Figure B", "Figure C", "Figure D"], fig("q06", "Contains Fig. (X)", "Look for the same shape the same way up, with no turning.")),
  q(7, "Coding-Decoding", "If 'Clock' is called 'Television', 'Television' is called 'Radio', 'Radio' is called 'Oven', 'Oven' is called 'Grinder' and 'Grinder' is called 'Iron', then in which will a woman bake?", ["Radio", "Oven", "Grinder", "Iron"], tile("A woman will bake in the ___.", "We bake in an oven — what is an oven called here?")),
  q(8, "Pattern Completion", "Which of the following options would complete the pattern given in Fig. (X)?", ["Figure A", "Figure B", "Figure C", "Figure D"], fig("q08", "The ? part", "Compare the bricks in each column of the part above it.")),
  q(9, "Paper Folding", "A square transparent Sheet (X), with a pattern and a dotted line on it is given. Find the figure from the options as to how the pattern would appear when the transparent sheet is folded along the dotted line.", ["Figure A", "Figure B", "Figure C", "Figure D"], fig("q09", "Folded sheet", "The left half folds over onto the right half and both patterns show.")),
  q(10, "Direction Sense", "Vansh and Puneet started walking from two different positions A and B respectively. Vansh walks 3 km North and turns to East and walks 4 km and again turns to North and walks 2 km and finally turns to East and walks 4 km to reach point 'C'. Similarly, Puneet walks 3 km North and turns to West and walks 4 km and finally turns to North, walks 2 km and meet Vansh at point 'C'. What was the distance between Vansh and Puneet's starting positions?", ["10 km", "12 km", "15 km", "14 km"], dial("Both reach C 5 km north of their start; compare how far east and west they went.", { unit: "km" })),
  q(11, "Mathematical Operations", "If 'P' denotes '×', 'R' denotes '÷', 'M' denotes '−' and 'S' denotes '+', then the value of 24R8S7M2P5 is", ["4 4/5", "28", "40", "0"], dial("Swap every letter for its sign, then use BODMAS.")),
  q(12, "Dot Situation", "Select a figure from the options which satisfies the same condition of placement of the dots as in Fig. (X).", ["Figure A", "Figure B", "Figure C", "Figure D"], fig("q12", "Same dot places", "One dot is in the circle and triangle only; the other is in the triangle and square only.")),
  q(13, "Dictionary Order", "Arrange the given words as they occur in a dictionary and select the correct option.\n1. Fight  2. Freak  3. Faint  4. Fault  5. Flick", ["4, 3, 1, 5, 2", "4, 3, 2, 5, 1", "3, 4, 1, 5, 2", "3, 4, 5, 1, 2"], { lab: { mode: "order", items: ["1", "2", "3", "4", "5"], labels: { "1": "Fight", "2": "Freak", "3": "Faint", "4": "Fault", "5": "Flick" }, ask: "Tap the words in dictionary order", hints: ["All start with F: compare the second letters, then the third."] } }),
  q(14, "Blood Relations", "Pointing to a girl in the photograph, Amar said, \"Her mother's brother is the only son of my mother's father\". How is the girl's mother related to Amar?", ["Mother", "Sister", "Aunt", "Grandmother"], tile("The girl's mother is Amar's ___.", "The only son of Amar's mother's father is Amar's uncle.")),
  q(15, "Figure Matrix", "Select a figure from the options which will complete the given figure matrix.", ["Figure A", "Figure B", "Figure C", "Figure D"], fig("q15", "The ? box", "In each row, the third figure puts the first two together.")),
  // ── Mathematical Reasoning ──
  q(16, "Estimation", "Find the estimated difference between 16928 and 8952 by rounding off each number to nearest hundreds.", ["7900", "8000", "7800", "7976"], dial("Round each number to the nearest hundred first.")),
  q(17, "Integers", "Which of the following statements is CORRECT?", S17, oneTrue(S17, "Test each statement with small numbers.")),
  q(18, "Polygons", "Study the given figures carefully. Which of the above figures are polygons?", ["Only (i)", "Both (i) and (ii)", "Both (i) and (iii)", "(i), (ii) and (iii)"], truth(["Figure (i) is a polygon.", "Figure (ii) is a polygon.", "Figure (iii) is a polygon."], { TFF: "A", TTF: "B", TFT: "C", TTT: "D" }, "A polygon is closed and made only of straight line segments.", { fig: F("q18") })),
  q(19, "Area", "If ABCD and PQRS are two identical squares, then find the area of the shaded region.", ["180 cm²", "170 cm²", "194 cm²", "173 cm²"], dial("The squares overlap in a small 2 cm × 1.5 cm rectangle that is not shaded.", { fig: F("q19"), unit: "cm²" })),
  q(20, "Clock Angles", "Find the measure of smaller angle formed by the hour and the minute hands of a clock at 10 O' clock.", ["60°", "90°", "45°", "30°"], dial("Each hour mark is 30° apart.", { unit: "°" })),
  q(21, "3D Shapes", "A triangular prism has P faces, Q vertices and R edges.", ["P = 5, Q = 5, R = 8", "P = 6, Q = 8, R = 12", "P = 5, Q = 6, R = 8", "P = 5, Q = 6, R = 9"], tile("A triangular prism: ___", "Two triangle ends and three rectangle sides.")),
  q(22, "Fractions", "Arrange the shaded fraction of following figures in ascending order.", ["Q, R, S, P", "P, Q, R, S", "S, R, Q, P", "R, S, P, Q"], { lab: { mode: "order", fig: F("q22"), items: ["P", "Q", "R", "S"], labels: { P: "P", Q: "Q", R: "R", S: "S" }, ask: "Tap the figures from the smallest shaded fraction to the largest", hints: ["Write each shaded part as a fraction, then compare."] } }),
  q(23, "Decimals", "Select the CORRECT match.", S23, oneTrue(S23, "Write each number name as a decimal yourself.")),
  q(24, "Angles", "Study the given figure carefully. If DOB is a straight line, then match the columns.\nColumn-I: (a) ∠AOB, (b) ∠AOE, (c) ∠AOC, (d) ∠BOD\nColumn-II: (i) Straight angle, (ii) Acute angle, (iii) Right angle, (iv) Obtuse angle", ["(a)→(i); (b)→(iv); (c)→(ii); (d)→(iii)", "(a)→(ii); (b)→(i); (c)→(iii); (d)→(iv)", "(a)→(ii); (b)→(iii); (c)→(iv); (d)→(i)", "(a)→(i); (b)→(ii); (c)→(iii); (d)→(iv)"], { lab: { mode: "match", fig: F("q24"), left: ["∠AOB", "∠AOE", "∠AOC", "∠BOD"], right: [{ key: "i", text: "Straight angle" }, { key: "ii", text: "Acute angle" }, { key: "iii", text: "Right angle" }, { key: "iv", text: "Obtuse angle" }], map: { "i,iv,ii,iii": "A", "ii,i,iii,iv": "B", "ii,iii,iv,i": "C", "i,ii,iii,iv": "D" }, hints: ["The box at O marks a right angle; DOB is a straight line."] } }),
  q(25, "Number Line", "Which of the following number lines correctly represents (−5) + 8?", ["Number line A", "Number line B", "Number line C", "Number line D"], fig("q25", "(−5) + 8", "Start at 0, go to −5, then jump 8 to the right.", false)),
  q(26, "Divisibility", "Find the greatest number which always divides the product of the predecessor and successor of an odd natural number other than 1.", ["6", "4", "8", "16"], dial("Try 3, 5 and 7: work out 2 × 4, 4 × 6 and 6 × 8.")),
  q(27, "Integers", "Amulya and Amar visited two places A and B respectively in Kashmir and recorded the minimum temperatures on a particular day as −4°C at A and −1°C at B. Which of the following statements is true?", S27, oneTrue(S27, "On a thermometer, −4 is below −1.")),
  q(28, "Polygons", "The number of diagonals in a heptagon is ______.", ["14", "15", "18", "10"], dial("From each of the 7 corners, a diagonal goes to every corner that is not next to it.")),
  q(29, "Perimeter", "In the given figure, all triangles are equilateral and AB = 16 units. Other triangles have been formed by taking the mid points of the sides. What is the perimeter of the figure?", ["92 units", "93 units", "91 units", "None of these"], dial("Each attached triangle hides half a side and adds two sides of its own.", { fig: F("q29"), unit: "units" })),
  q(30, "Roman Numerals", "Find the value of LVIII + XXIV + LXXXIX + XXXII − XCIV.", ["XCIX", "XCVIII", "CIX", "CVII"], tile("The value is ___.", "Change each numeral to a number, work it out, then change back.")),
  q(31, "Symmetry", "Which of the following figures has more than three lines of symmetry?", ["Figure A", "Figure B", "Figure C", "Figure D"], fig("q31", "More than 3 lines", "Count the fold lines of each figure.", false)),
  q(32, "Number Names", "The number 7250371 is written in International System as ______.", ["Seventy two lakh fifty thousand three hundred seventy one.", "Seven million twenty five thousand three hundred seventy one.", "Seven million two hundred fifty thousand three hundred seventy one.", "None of these"], tile("7,250,371 = ___", "In the International System, group the digits in threes: 7,250,371.")),
  q(33, "Data Handling", "The given bar graph shows number of cars washed by five children to raise money for local children hospital. What is the difference between the number of cars washed by (Trishi and Sam) & (Mohit and Mini)?", ["20", "30", "35", "25"], dial("Read each bar, add the two pairs, then subtract.", { fig: F("q33") })),
  q(34, "Fractions", "What should come in the place of '?' so that the sum of fractions on each line is same?", ["1/17", "3/17", "5/17", "6/17"], dial("Find the sum of the top line first.", { fig: F("q34") })),
  q(35, "Large Numbers", "The sum of predecessor and successor of the smallest five digit number formed from the digits 1, 4, 0, 2, 5 (each digit used only once) is ______.", ["20490", "20480", "2490", "20508"], dial("0 can't be the first digit of the smallest number.")),
  // ── Everyday Mathematics ──
  q(36, "Money", "Team coach Abhimanyu needs to buy 16 bats for the cricket team. The list below shows the prices of cricket bats at two shops.\n(i) Shop A : A package of 8 cricket bats costs ₹ 2560.\n(ii) Shop B : A package of 4 cricket bats costs ₹ 1550.\nWhat is the amount of money he will save if he buys 16 cricket bats from shop A than shop B?", ["₹ 2000", "₹ 1080", "₹ 1200", "₹ 1000"], dial("16 bats = 2 packs at Shop A or 4 packs at Shop B.", { unit: "₹" })),
  q(37, "Perimeter", "A rectangular piece of land measures 4.5 cm by 2.5 cm. Each side is to be fenced with four rows of wires. What is the total length of wire needed?", ["28 cm", "56 cm", "35 cm", "42 cm"], dial("Find the perimeter, then multiply by 4.", { unit: "cm" })),
  q(38, "Money", "In a regular week, there are 5 working days and for each day, the working hours are 8. A man gets ₹ 2.40 per hour for regular work and ₹ 3.20 per hour for overtime. If he earns ₹ 432 in 4 weeks, then how many hours does he work for?", ["160 hrs", "175 hrs", "180 hrs", "195 hrs"], dial("Find the regular pay for 4 weeks; the rest is overtime.", { unit: "hrs" })),
  q(39, "Fractions", "To make a mocktail, Ashima mixed 2 1/3 L of soda, 1 2/3 L of lime syrup and 1 5/6 L of water together. Find the total amount of mocktail she made.", ["5 5/6 L", "2 1/6 L", "4 1/6 L", "5 1/3 L"], tile("Total mocktail = ___", "2 1/3 and 1 2/3 make a whole number first.")),
  q(40, "Large Numbers", "In 2016, the population of a certain village was 105250. By January 2017, it increased by 4315. During this period, 9242 people left the village. What was the population of the village in January 2017?", ["100323", "118807", "110177", "None of these"], dial("Add the increase, then take away those who left.")),
  q(41, "LCM", "Three boys steps off together from the same spot. Their steps measure 63 cm, 70 cm and 77 cm, respectively. What is the minimum distance each should cover so that all can cover distance in complete steps?", ["6930 cm", "6000 cm", "7000 cm", "6520 cm"], dial("The distance must be a multiple of all three step lengths.", { unit: "cm" })),
  q(42, "Fractions", "It was estimated that because of people switching to Metro trains, about 33000 tonnes of CNG, 3300 tonnes of diesel and 21000 tonnes of petrol was saved by the end of year 2016. Find the fraction of the quantity of diesel and petrol is saved together to the quantity of CNG saved.", ["1/10", "81/110", "7/11", "110/81"], dial("(diesel + petrol) ÷ CNG, in lowest terms.")),
  q(43, "Decimals", "Raghav walked 42.25 km in four days. He walked 8.25 km on Monday, 7.52 km on Tuesday, 11.27 km on Wednesday and rest of distance on Thursday. How much distance did he walk on Thursday?", ["16.24 km", "16.41 km", "15.21 km", "15.41 km"], dial("Add the three days, then subtract from 42.25.", { unit: "km" })),
  q(44, "Measurement", "A barrel has 70 L 200 mL of milk. Jugs, each of capacity 130 mL are filled from this barrel. How many such jugs can be filled from this barrel?", ["500", "540", "480", "620"], dial("Change 70 L 200 mL to mL, then divide by 130.")),
  q(45, "Money", "A vendor supplies 105 litres of milk to a hotel in the morning and 85 litres of milk in the evening. If the milk costs ₹ 20 per litre, then how much money is due to the vendor per week?", ["₹ 35000", "₹ 42000", "₹ 39500", "₹ 26600"], dial("Litres per day × ₹ 20 × 7 days.", { unit: "₹" })),
  // ── Achievers Section ──
  q(46, "Geometry", "Fill in the blanks.\n(i) Two lines having no common point are called P lines.\n(ii) The minimum number of lines required to form a closed figure is Q.\n(iii) A chord that passes through the centre of a circle is R.\n(iv) 3/5 of a right angle is S.", ["P: Intersecting, Q: 2, R: diameter, S: 90°", "P: Parallel, Q: 3, R: radius, S: 70°", "P: Intersecting, Q: 4, R: segment, S: 60°", "P: Parallel, Q: 3, R: diameter, S: 54°"], tile("P, Q, R, S = ___", "A right angle is 90°; find 3/5 of it.")),
  q(47, "Data Handling", "The given line graph shows the number of toys sold by a store in five months. What is the ratio of the toys sold in April and June together to the toys sold in August and July together?", ["9 : 8", "8 : 9", "7 : 6", "6 : 7"], dial("Read April, June, July and August off the graph, then simplify.", { fig: F("q47") })),
  q(48, "Fractions & Decimals", "Read the statements carefully and state 'T' for true and 'F' for false.\n(P) A fraction is said to be in simplest form if its numerator and denominator have no common factor other than 1.\n(Q) 5/9 is greater than 4/5.\n(R) Fractions can't be represented on the number line.\n(S) In the place value of decimals, as we go from left to right, the multiplying factor becomes 1/10 of the previous factor.", ["P: T, Q: F, R: F, S: T", "P: T, Q: T, R: F, S: T", "P: F, Q: T, R: F, S: F", "P: F, Q: T, R: T, S: F"], truth(S48, { TFFT: "A", TTFT: "B", FTFF: "C", FTTF: "D" }, "For (Q), compare 5/9 and 4/5 with a common denominator.")),
  q(49, "Divisibility", "Study the given statements carefully and select the correct option.\nStatement-I : A natural number is divisible by 8, if the number formed by last three digits is divisible by 8.\nStatement-II : 987648 is divisible by 8.", ["Both Statement-I and Statement-II are true.", "Both Statement-I and Statement-II are false.", "Statement-I is true but Statement-II is false.", "Statement-I is false but Statement-II is true."], truth(["A natural number is divisible by 8, if the number formed by last three digits is divisible by 8.", "987648 is divisible by 8."], { TT: "A", FF: "B", TF: "C", FT: "D" }, "Check 648 ÷ 8 yourself.")),
  q(50, "Integers & Perimeter", "Match the following.\n(P) The smallest integer greater than every negative integer is\n(Q) The value of 49 − (−40) − (−3) + 69 − 80 is\n(R) If the number 7254*98 is divisible by 22, the digit at * is\n(S) A wire is cut into several small pieces. Each of the small pieces is bent into a square of side 2 cm. If the total area of small squares is 28 cm², then the original length of wire (in cm) is\nColumn-II: (i) 6, (ii) 56, (iii) 0, (iv) 81", ["(P)-(i), (Q)-(ii), (R)-(iii), (S)-(iv)", "(P)-(iii), (Q)-(ii), (R)-(i), (S)-(iv)", "(P)-(iii), (Q)-(iv), (R)-(i), (S)-(ii)", "(P)-(iii), (Q)-(iv), (R)-(ii), (S)-(i)"], { lab: { mode: "match", left: ["The smallest integer greater than every negative integer", "49 − (−40) − (−3) + 69 − 80", "7254*98 is divisible by 22; the digit at *", "Wire length, if its 2 cm squares have a total area of 28 cm²"], right: [{ key: "i", text: "6" }, { key: "ii", text: "56" }, { key: "iii", text: "0" }, { key: "iv", text: "81" }], map: { "i,ii,iii,iv": "A", "iii,ii,i,iv": "B", "iii,iv,i,ii": "C", "iii,iv,ii,i": "D" }, hints: ["Divisible by 22 means divisible by both 2 and 11."] } }),
];

const ids = (a: number, b: number) => IMO1718_SETB_QUESTIONS.slice(a, b).map((x) => x.id);

export const IMO1718_SETB_EXAM: Exam = {
  id: "imo-2017-18-class-6-set-b",
  code: "IMO-2017-18-G6-SET-B",
  title: "SOF International Mathematics Olympiad 2017-18 (Class 6 - Set B)",
  subtitle: "Science Olympiad Foundation • Class 6 • Set B • Level 1 Paper",
  description:
    "SOF International Mathematics Olympiad (IMO) Class 6 Question Paper Set B (2017-18) covering Logical Reasoning, Mathematical Reasoning, Everyday Mathematics, and the Achievers Section.",
  subjectId: "sub_mathematics",
  subjectName: "Mathematics & Logical Reasoning",
  grade: 6,
  academicYear: "2017-18",
  durationMinutes: 45,
  totalMarks: 60,
  passingMarks: 24,
  totalQuestions: 50,
  rules: {
    allowBacktrack: true,
    shuffleQuestions: false,
    showTimer: true,
    autoSubmitOnTimeUp: true,
    passPercentage: 40,
    negativeMarkingEnabled: false,
    instructions: [
      "Only 4 hints can be used: 1-mark questions will only get 1/2 mark, and 3-mark questions cut 1 & half mark for taking a hint",
      "The question paper comprises four sections: Logical Reasoning (15 questions), Mathematical Reasoning (20 questions), Everyday Mathematics (10 questions) and Achievers Section (5 questions).",
      "Each question in the Achievers Section carries 3 marks, whereas all other questions carry 1 mark each.",
      "All questions are compulsory. There is no negative marking.",
      "You may move freely between questions using the Question Palette.",
      "The examination lasts 45 minutes and submits automatically when time expires.",
    ],
  },
  status: "Published",
  createdAt: "2026-12-28T00:00:00Z",
  updatedAt: "2026-12-28T00:00:00Z",
  sections: [
    { id: "sec_logical", title: "Logical Reasoning", description: "15 Questions (1 Mark each)", questionIds: ids(0, 15) },
    { id: "sec_math", title: "Mathematical Reasoning", description: "20 Questions (1 Mark each)", questionIds: ids(15, 35) },
    { id: "sec_everyday", title: "Everyday Mathematics", description: "10 Questions (1 Mark each)", questionIds: ids(35, 45) },
    { id: "sec_achievers", title: "Achievers Section", description: "5 Questions (3 Marks each)", questionIds: ids(45, 50) },
  ],
  questionIds: IMO1718_SETB_QUESTIONS.map((x) => x.id),
};
