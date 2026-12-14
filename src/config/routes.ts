export const routes = {
  home: "/",
  explore: "/explore",
  categories: "/categories",
  courses: "/courses",
  report: "/report",
  workshops: "/workshops",
  instructors: "/instructors",
  about: "/about",
  signIn: "/sign-in",
} as const;

export const primaryNavigation = [
  "home",
  "explore",
  "categories",
  "workshops",
  "about",
] as const;
