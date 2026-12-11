/** The group's schools, offered wherever a school is chosen. The first is the default. */
export const SCHOOLS = [
  "Cambridge Court World School (CCWS)",
  "Cambridge Court International School (CCIS)",
  "Cambridge Court High School (CCHS)",
];

/** The account's school if it is one of ours, else CCWS. */
export const schoolFor = (name?: string) =>
  SCHOOLS.find((s) => name && s.toLowerCase().includes(name.trim().toLowerCase())) ?? SCHOOLS[0];
