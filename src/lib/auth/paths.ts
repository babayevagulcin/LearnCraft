import { routes } from "@/config/routes";
import type { routing } from "@/i18n/routing";

export type AuthLocale = (typeof routing.locales)[number];

const authPaths = new Set<string>([
  routes.signIn, routes.signUp, routes.forgotPassword, routes.verifyEmail, routes.resetPassword,
]);
const localOrigin = "https://learncraft.invalid";

export function authPath(locale: AuthLocale, pathname: string) {
  return locale === "en" ? `/en${pathname === "/" ? "" : pathname}` : pathname;
}

function withoutLocale(pathname: string) {
  return pathname.replace(/^\/(?:az|en)(?=\/|$)/, "") || "/";
}

export function isAuthPage(pathname: string) {
  const path = withoutLocale(pathname).replace(/\/$/, "") || "/";
  return authPaths.has(path) || path === routes.account || path.startsWith(`${routes.account}/`);
}

export function returnPath(locale: AuthLocale, input?: string | null): string {
  const fallback = authPath(locale, routes.account);
  if (!input || !input.startsWith("/") || input.startsWith("//") || /[\\\s\x00-\x1f]/.test(input)) return fallback;
  const url = new URL(input, localOrigin);
  if (url.origin !== localOrigin || /%2f|%5c|%25/i.test(url.pathname)) return fallback;
  const path = withoutLocale(url.pathname);
  if (path.startsWith("//")) return fallback;
  const firstSegment = path.split("/")[1];
  let segment: string;
  try {
    segment = decodeURIComponent(firstSegment).toLowerCase();
  } catch {
    return fallback;
  }
  if (authPaths.has(`/${segment}`) || ["api", "auth", "_next", "_vercel"].includes(segment)) return fallback;
  return `${authPath(locale, path)}${url.search}${url.hash}`;
}

export function queryPath(pathname: string, params: Record<string, string>) {
  return `${pathname}?${new URLSearchParams(params)}`;
}
