import type { Question } from "@/types/question";
import type { Exam } from "@/types/exam";
import type { JudgeCfg, SlotsCfg } from "@/components/activities/nso-play/types";
import { build, picItems, picOpts } from "@/data/nso2";
import { clues, judge } from "@/data/nso6";

/**
 * SOF National Science Olympiad (NSO) · Class 7 — two worksheets from the school's NSO pack.
 *
 *   1. NSO Practice – Class 7: Motion and Time                    10 questions (key supplied)
 *   2. NSO Practice – Class 7: Electric Current and its Effects   10 questions (key supplied)
 *
 * Wording and options are the printed ones, with clear typos fixed ("ten" → "zero",
 * "pulls" → "pulled", "by7" → "by it"). Changes from the sheet:
 *   Motion Q5   the figure was a drawing the file did not keep; redrawn to match the key
 *               (5 images over 6 m at 12 images a second).
 *   Motion Q7   the printed options were missing; written as the four 5-second intervals,
 *               so the key letter is C (10 s to 15 s), not the sheet's (b).
 *   Electric Q9 no printed option was right (statement 4 is false: a magnet works through
 *               paper), so option C "1, 3 and 4 only" is corrected to "1 and 3 only".
 * Pictures are crops of the paper in /public/papers/nso7/.
 */

const PQ = "Practice Questions";
const fig = (n: string) => `nso7/${n}_fig`;
const tiles = (words: string[]) => words.map((t) => ({ id: t, label: t }));
/** Statements with their own ids; the option is the exact set marked false. */
export const falseSet = (title: string, task: string, list: [string, string][], table: Record<"A" | "B" | "C" | "D", string>, labels: [string, string] = ["True", "False"]): JudgeCfg => ({
  type: "judge", title, task, labels, statements: list.map(([id, text]) => ({ id, text })), rule: { type: "falseSet", table },
});
/** Drop a tile on every slot; the row of tiles in slot order is the option. */
export const chart = (title: string, task: string, slots: string[], tileWords: string[], table: Partial<Record<"A" | "B" | "C" | "D", string>>): SlotsCfg => ({
  type: "slots", variant: "chart", title, task, slots: slots.map((s) => ({ id: s, label: s })), tiles: tiles(tileWords), reuse: true, rule: { type: "values", table },
});
export const sentence = (title: string, task: string, text: string, slots: string[], tileWords: string[], table: Partial<Record<"A" | "B" | "C" | "D", string>>): SlotsCfg => ({
  type: "slots", variant: "sentence", title, task, text, slots: slots.map((s) => ({ id: s, label: s })), tiles: tiles(tileWords), reuse: true, rule: { type: "values", table },
});

/* ───────────── 1. Motion and time ───────────── */

const GRAPHS = ["Graph A", "Graph B", "Graph C", "Graph D"];
const VT = ["Graph A", "Graph B", "Graph C", "Graph D"];

const motion = build({
  key: "mt",
  grade: 7,
  examId: "nso-class7-motion-time",
  code: "NSO-G7-MOTION",
  title: "NSO Practice – Class 7: Motion and Time",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 7 NSO practice on speed, distance-time and speed-time graphs, the simple pendulum and average speed. 10 questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: PQ, topic: "Speed-time graphs",
      text: "In a 200 m race, two competitors P and Q reached the finishing line at the same time. Which of the following graphs shows that both the competitors reach the finishing line at time t?",
      options: picOpts("nso7/mt01", GRAPHS), key: "C",
      act: {
        type: "sort", title: "Same distance by time t?", task: "The area under a speed-time graph is the distance. Put each graph in a box.",
        bins: ["P and Q cover the same distance by t", "They cover different distances by t"], items: picItems("nso7/mt01", GRAPHS), rule: { type: "inBin", bin: 0 },
      },
      hint: "Both ran 200 m, so the areas under P's line and Q's line up to t must be equal.",
    },
    {
      n: 2, part: PQ, topic: "Velocity-time graphs", media: fig("mt02"),
      text: "The velocity-time graph for a particle is given below. The displacement of the particle is:",
      options: ["Zero", "20 m", "-20 m", "40 m"], key: "A",
      act: sentence("Add up the areas", "Find each triangle's area from the graph and drop it in.", "From 0 to 20 s the area above the time axis is {up} m. From 20 to 40 s the area below the axis is {down} m.", ["up", "down"], ["100", "200", "400", "20"], { A: "200|200" }),
      hint: "Area above the axis counts forward, area below counts backward.",
    },
    {
      n: 3, part: PQ, topic: "Average speed",
      text: "Rohan is going to school with his father by car. He decides to note the readings on the odometer of car after every five minutes till he reaches the school. The given table shows the odometer reading of his journey.\nTime (am): 7:30, 7:35, 7:40, 7:45, 7:50\nOdometer reading (km): 36593, 36596, 36599, 36602, 36605\nIf he left for school at 7:30 am, then find the average speed of the car.",
      options: ["5 m/s", "6 m/s", "10 m/s", "15 m/s"], key: "C",
      act: sentence("Read the odometer", "Drop the distance and the time into the blanks.", "The car goes {d} km in {t} minutes.", ["d", "t"], ["3", "12", "36605", "5", "20", "25"], { C: "12|20" }),
      hint: "12 km in 20 minutes is 12 000 m in 1200 s.",
    },
    {
      n: 4, part: PQ, topic: "Simple pendulum", media: fig("mt04"),
      text: "The bob of a simple pendulum is pulled to one side and released. The variation of velocity of the pendulum from the point of release with time is shown in the given figure.\nA car takes equal time to travel from point P to a point Q as the time taken by pendulum to complete five oscillations. If the car is travelling at a constant speed of 20 m/s, then the distance between points P and Q is",
      options: ["200 m", "150 m", "100 m", "75 m"], key: "A",
      act: sentence("Time the swings", "Read one full wave from the graph.", "One oscillation takes {p} s, so five oscillations take {f} s.", ["p", "f"], ["1", "2", "4", "5", "10", "20"], { A: "2|10", C: "1|5" }),
      hint: "Distance = speed × time.",
    },
    {
      n: 5, part: PQ, topic: "Speed", media: fig("mt05"),
      text: "A ball is falling with constant velocity as shown in the given figure. A camera is taking images of its motion at the rate of 12 images per second. The speed of the ball is:",
      options: ["12.5 m/s", "10 m/s", "16.2 m/s", "18 m/s"], key: "D",
      act: sentence("Count the gaps", "Count the gaps between the images of the ball.", "The ball covers 6 m in {n} gaps, and each gap takes 1/12 of a second.", ["n"], ["3", "4", "5", "6"], { D: "4" }),
      hint: "5 images have 4 gaps between them.",
    },
    {
      n: 6, part: PQ, topic: "Velocity-time graphs", media: fig("mt06"),
      text: "A ball slides down the sloping runway and reaches a smooth flat surface as shown in the given figure. Which of the following velocity (v) - time (t) graphs best represent motion of the ball?",
      options: picOpts("nso7/mt06", VT), key: "B",
      act: {
        type: "sort", title: "Down the slope, then flat", task: "Put each graph in a box.",
        bins: ["Speeds up, then keeps a steady speed", "Something else"], items: picItems("nso7/mt06", VT), rule: { type: "inBin", bin: 0 },
      },
      hint: "On the slope the ball speeds up. On the smooth flat part nothing slows it.",
    },
    {
      n: 7, part: PQ, topic: "Distance-time graphs", media: fig("mt07"),
      text: "In the distance time graph of an object, in which time interval speed of the object is maximum?",
      options: ["0 s to 5 s", "5 s to 10 s", "10 s to 15 s", "15 s to 20 s"], key: "C",
      act: clues("Steepest climb", "Tick every clue that fits each interval.", ["The distance goes up in this interval", "It covers 20 m in these 5 seconds"], ["0 s to 5 s", "5 s to 10 s", "10 s to 15 s", "15 s to 20 s"]),
      hint: "A flat line means the object is not moving.",
    },
    {
      n: 8, part: PQ, topic: "Distance-time graphs", media: fig("mt08"),
      text: "Two friends X and Y start a journey at different times as shown in the graph. Which of the following statements is false regarding their motion?",
      options: ["Y moves with uniform speed", "Both move with same speed", "Both meet at 10:30 am", "Speed of X is more than speed of Y"], key: "B",
      act: judge("Read the graph", "Mark each statement true or false.", ["Y moves with uniform speed", "Both move with same speed", "Both meet at 10:30 am", "Speed of X is more than speed of Y"], ["True", "False"], true),
      hint: "The steeper line is the faster friend.",
    },
    {
      n: 9, part: PQ, topic: "Simple pendulum", media: fig("mt09"),
      text: "If the time taken by the bob of a pendulum to move from point Y to W is 2 sec., then the time taken by it to complete two oscillations is _________.",
      options: ["8 sec.", "12 sec.", "16 sec.", "4 sec."], key: "C",
      act: sentence("Part of a swing", "Drop the part of the swing and the time for one oscillation.", "Y to W is {part} of an oscillation, so one oscillation takes {one} s.", ["part", "one"], ["a quarter", "half", "a whole", "2", "4", "8"], { C: "a quarter|8", A: "half|4", D: "a whole|2" }),
      hint: "One oscillation goes Y → W → Y → X → Y.",
    },
    {
      n: 10, part: PQ, topic: "Distance-time graphs", media: fig("mt10"),
      text: "Study the displacement-time graph of a toy car given here and choose the correct statement from the following:\n1. The toy car is the fastest during the first 10 seconds.\n2. The toy car is the slowest between 10 seconds and 20 seconds.\n3. Distance travelled by the car is 3 m during the time interval 30 seconds to 40 seconds.\n4. Total distance covered by the toy car is 10 m.",
      options: ["1 and 2 only", "3 and 4 only", "1, 2 and 3 only", "1, 2, 3 and 4"], key: "C",
      act: falseSet("Check each statement", "Use the graph. Mark each statement true or false.", [
        ["1", "1. The toy car is the fastest during the first 10 seconds."],
        ["2", "2. The toy car is the slowest between 10 seconds and 20 seconds."],
        ["3", "3. Distance travelled by the car is 3 m during the time interval 30 seconds to 40 seconds."],
        ["4", "4. Total distance covered by the toy car is 10 m."],
      ], { A: "3,4", B: "1,2", C: "4", D: "" }),
      hint: "The car goes 5 m, then 2 m, then 3 m, then comes back 3 m.",
    },
  ],
});

/* ───────────── 2. Electric current and its effects ───────────── */

const electric = build({
  key: "ec",
  grade: 7,
  examId: "nso-class7-electric-current",
  code: "NSO-G7-ELECTRIC",
  title: "NSO Practice – Class 7: Electric Current and its Effects",
  subtitle: "National Science Olympiad • Practice Paper",
  description: "Class 7 NSO practice on circuits, bulbs and switches, electromagnets, magnetic effect of current and household wiring. 10 questions.",
  minutesPerQuestion: 3,
  questions: [
    {
      n: 1, part: PQ, topic: "Circuits", media: fig("ec01"),
      text: "Four identical bulbs are connected through two combinations as shown in the given diagrams I and II. Which of the following statement(s) is/are incorrect?\n(i) The light bulbs in the diagram II are dimmer.\n(ii) The light bulbs in the diagram I are dimmer.\n(iii) The light bulbs in the diagram I will not light up.\n(iv) All the light bulbs in both the diagrams I and II have equal brightness.",
      options: ["(i) only", "(ii) and (iii) only", "(ii) and (iv) only", "(i), (ii) and (iii) only"], key: "D",
      act: falseSet("Trace the bulbs", "In each diagram, count how many bulbs share each path from the cell. Mark each statement correct or incorrect.", [
        ["i", "(i) The light bulbs in the diagram II are dimmer."],
        ["ii", "(ii) The light bulbs in the diagram I are dimmer."],
        ["iii", "(iii) The light bulbs in the diagram I will not light up."],
        ["iv", "(iv) All the light bulbs in both the diagrams I and II have equal brightness."],
      ], { A: "i", B: "ii,iii", C: "ii,iv", D: "i,ii,iii" }, ["Correct", "Incorrect"]),
      hint: "In both diagrams every path from the cell goes through two bulbs.",
    },
    {
      n: 2, part: PQ, topic: "Electromagnets", media: fig("ec02"),
      text: "In an experiment, a wire is coiled around two iron bars PQ and XY as shown in the given figure. The poles at parts P, Q, X and Y are",
      options: ["P: N, Q: S, X: N, Y: S", "P: S, Q: N, X: N, Y: S", "P: S, Q: N, X: S, Y: N", "P: N, Q: S, X: S, Y: N"], key: "B",
      act: chart("Name the poles", "Follow the current round each bar. Drop N or S on each end.", ["P", "Q", "X", "Y"], ["N", "S"], { A: "N|S|N|S", B: "S|N|N|S", C: "S|N|S|N", D: "N|S|S|N" }),
      hint: "Look along a bar from one end: current going anticlockwise makes that end a north pole.",
    },
    {
      n: 3, part: PQ, topic: "Magnets", media: fig("ec03"),
      text: "A magnet attracts some iron foils as shown in the given figure. A rod PQ is placed near the lowest piece of iron foil. The foil repels the rod. What can be deduced from the given situation?",
      options: ["Q is a north pole", "P is a north pole", "P and Q are unmagnetized", "P and Q have same poles"], key: "B",
      act: judge("Follow the chain", "Each foil becomes a magnet. Mark each sentence: can it be deduced?", ["Q is a north pole", "P is a north pole", "P and Q are unmagnetized", "P and Q have same poles"], ["Can be deduced", "Cannot"]),
      hint: "The bottom of the foil chain hanging from N is also N. Repulsion needs like poles.",
    },
    {
      n: 4, part: PQ, topic: "Electromagnets", media: fig("ec04"),
      text: "In the given figure, when circuit is closed the iron bar attracts some iron filings. Which of the following statements are correct?\n(i) The iron bar is demagnetized when electricity passes through it.\n(ii) The iron bar loses its magnetism when the switch is turned off.\n(iii) The experiment shows the magnetic effect of electric current.\n(iv) The iron filings will not be attracted to the iron bar when the dry cells run out of energy.",
      options: ["(i) and (ii) only", "(i) and (iv) only", "(ii), (iii) and (iv) only", "(ii) and (iv) only"], key: "C",
      act: falseSet("The electromagnet", "Mark each statement true or false.", [
        ["i", "(i) The iron bar is demagnetized when electricity passes through it."],
        ["ii", "(ii) The iron bar loses its magnetism when the switch is turned off."],
        ["iii", "(iii) The experiment shows the magnetic effect of electric current."],
        ["iv", "(iv) The iron filings will not be attracted to the iron bar when the dry cells run out of energy."],
      ], { A: "iii,iv", B: "ii,iii", C: "i", D: "i,iii" }),
      hint: "An electromagnet works only while current flows.",
    },
    {
      n: 5, part: PQ, topic: "Circuits", media: fig("ec05"),
      text: "Which of the following statements is incorrect for the given circuit?",
      options: ["The battery is not connected properly in circuit.", "When compass is kept near the circuit, it will not show any deflection.", "The bulb in the given circuit will not glow.", "Due to battery in this circuit, connecting wire behaves as a magnet."], key: "D",
      act: judge("Check the circuit", "Look at how the two cells face. Mark each statement true or false.", ["The battery is not connected properly in circuit.", "When compass is kept near the circuit, it will not show any deflection.", "The bulb in the given circuit will not glow.", "Due to battery in this circuit, connecting wire behaves as a magnet."], ["True", "False"], true),
      hint: "The two cells face opposite ways, so no current flows.",
    },
    {
      n: 6, part: PQ, topic: "Magnetic field", media: fig("ec06"),
      text: "Two bar magnets are placed next to each other with opposite poles facing each other as shown in the figure. The point(s) where magnetic field due to these bar magnets is zero is/are",
      options: ["Q only", "P only", "P and Q only", "P, Q and R"], key: "A",
      act: falseSet("Where do the fields cancel?", "At each point, do the two magnets pull a compass in opposite directions equally?", [
        ["P", "The field is zero at P."],
        ["Q", "The field is zero at Q."],
        ["R", "The field is zero at R."],
      ], { A: "P,R", B: "Q,R", C: "R", D: "" }, ["Zero here", "Not zero here"]),
      hint: "At Q, the left magnet's field points down and the right magnet's points up.",
    },
    {
      n: 7, part: PQ, topic: "Magnetic effect of current", media: fig("ec07"),
      text: "The figure shows two parallel wires carrying current in opposite direction. The current creates strong magnetic fields around the wire. P, Q and R are plotting compasses equally spaced with Q mid-way between the wires. The directions shown by the needles of the compasses are (for outward of magnetic field take the direction of needle as upward):",
      options: picOpts("nso7/ec07", ["Option A needles", "Option B needles", "Option C needles", "Option D needles"]), key: "B",
      act: chart("Point the needles", "Drop Up or Down on each compass.", ["P", "Q", "R"], ["Up", "Down"], { A: "Up|Up|Up", B: "Up|Down|Up", C: "Up|Down|Down", D: "Down|Up|Down" }),
      hint: "Between the wires both fields point the same way. Outside, each wire's own field wins.",
    },
    {
      n: 8, part: PQ, topic: "Household circuits", media: fig("ec08"),
      text: "What is the error in the following household circuit diagram?",
      options: ["There is no error in the above circuit.", "There should be an earth wire connected to the load.", "The switch should be connected to the live wire.", "The neutral wire and the live wire in the socket should be interchanged."], key: "C",
      act: judge("Find the error", "Mark each one: is it the error in this diagram?", ["There is no error in the above circuit.", "There should be an earth wire connected to the load.", "The switch should be connected to the live wire.", "The neutral wire and the live wire in the socket should be interchanged."], ["The error", "Not the error"]),
      hint: "Which wire is the switch on?",
    },
    {
      n: 9, part: PQ, topic: "Magnets",
      text: "Which of the following statement(s) is/are correct?\n1. A bar magnet becomes weak if broken along its length.\n2. If a bar magnet is broken into two pieces, total number of north poles becomes 4.\n3. Magnetism is induced in an iron nail placed near a magnet.\n4. Magnetic effect can’t pass through non-magnetic substance.",
      options: ["2 and 4 only", "1 only", "1 and 3 only", "1, 2, 3 and 4"], key: "C",
      act: falseSet("Check each statement", "Mark each statement true or false.", [
        ["1", "1. A bar magnet becomes weak if broken along its length."],
        ["2", "2. If a bar magnet is broken into two pieces, total number of north poles becomes 4."],
        ["3", "3. Magnetism is induced in an iron nail placed near a magnet."],
        ["4", "4. Magnetic effect can’t pass through non-magnetic substance."],
      ], { A: "1,3", B: "2,3,4", C: "2,4", D: "" }),
      hint: "Each broken piece has one north pole. A magnet works through paper.",
    },
    {
      n: 10, part: PQ, topic: "Circuits", media: fig("ec10"),
      text: "A circuit diagram is shown here. Which of the following switches must be closed so that only bulb I lights up?",
      options: ["S1, S2 and S5 only", "S3 and S4 only", "S2, S3 and S5 only", "S1, S2, S3, S4 and S5"], key: "A",
      act: chart("Set the switches", "Drop Closed or Open on each switch so that only bulb I lights.", ["S1", "S2", "S3", "S4", "S5"], ["Closed", "Open"], { A: "Closed|Closed|Open|Open|Closed", B: "Open|Open|Closed|Closed|Open", C: "Open|Closed|Closed|Open|Closed", D: "Closed|Closed|Closed|Closed|Closed" }),
      hint: "Follow a full loop from the cell through bulb I and back.",
    },
  ],
});

export const NSO7_PAPERS = [motion, electric];
export const NSO7_QUESTIONS: Question[] = NSO7_PAPERS.flatMap((p) => p.questions);
export const NSO7_EXAMS: Exam[] = NSO7_PAPERS.map((p) => p.exam);
