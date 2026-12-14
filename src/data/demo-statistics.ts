export type Statistic = Readonly<{
  id: "activeCourses" | "instructors" | "creativeCategories" | "learners";
  value: number;
}>;

// Fictional development fixtures. The production homepage must not load this module.
export const demoStatistics: readonly Statistic[] = [
  { id: "activeCourses", value: 120 },
  { id: "instructors", value: 45 },
  { id: "creativeCategories", value: 12 },
  { id: "learners", value: 850 },
];
