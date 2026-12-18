export const routes = {
  home: "/",
  explore: "/explore",
  categories: "/categories",
  courses: "/courses",
  report: "/report",
  workshops: "/workshops",
  instructors: "/instructors",
  about: "/about",
  contact: "/contact",
  signIn: "/sign-in",
  signUp: "/sign-up",
  forgotPassword: "/forgot-password",
  verifyEmail: "/verify-email",
  resetPassword: "/reset-password",
  account: "/account",
  instructorAccount: "/account/instructor",
  instructorApply: "/account/instructor/apply",
  admin: "/account/admin",
} as const;

export const primaryNavigation = [
  "home",
  "explore",
  "categories",
  "workshops",
  "about",
] as const;
