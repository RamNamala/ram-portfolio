import { educationSchema, type Education } from "@/lib/schemas";

/**
 * Background — SUPPORTING, COMPACT. Privacy rules: no dates, years,
 * semesters, event dates, durations or student counts; no teammate names.
 * Ordered by sequence only (most recent first).
 */
const items: Education[] = [
  {
    id: "ms",
    degree: "M.S., Computer Science",
    school: "University of Central Missouri",
    detail: "GPA 3.8 / 4.0",
    lines: [],
  },
  {
    id: "btech",
    degree: "B.Tech, Computer Science & Engineering",
    school: "KL University (Koneru Lakshmaiah), Hyderabad",
    lines: [
      { text: "Peer Mentor: Data Science & Big Data Analytics; Graph & Web Analytics" },
      { text: "1st place, Hackathon (team lead)", projectSlug: "fresh-farms" },
      { text: "1st place, Project Expo", projectSlug: "i-mach" },
    ],
  },
];

export const background: Education[] = items.map((e) => educationSchema.parse(e));
