import createMiddleware from "next-intl/middleware";
import { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { routing } from "./i18n/routing";
import { authCookies, developmentAuthConfig } from "./lib/auth/config";
import { isAuthPage } from "./lib/auth/paths";

const localize = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  // First visits use Azerbaijani. An explicit locale or a saved choice can override it.
  request.headers.delete("accept-language");
  const response = localize(request);
  if (!isAuthPage(request.nextUrl.pathname)) return response;

  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  const auth = developmentAuthConfig();
  if (!auth || response.headers.has("location") || !request.cookies.getAll().some(({ name }) =>
    name === auth.sessionCookie || name.startsWith(`${auth.sessionCookie}.`))) return response;

  const client = createServerClient(auth.url, auth.key, {
    cookieOptions: { ...authCookies(auth.secure), name: auth.sessionCookie },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies, headers) {
        for (const { name, value, options } of cookies) {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers ?? {})) response.headers.set(name, value);
        // Preserve next-intl's rewrite and locale request headers while forwarding refreshed cookies.
        const overrides = new Set((response.headers.get("x-middleware-override-headers") ?? "").split(",").filter(Boolean));
        overrides.add("cookie");
        response.headers.set("x-middleware-override-headers", Array.from(overrides).join(","));
        response.headers.set("x-middleware-request-cookie", request.headers.get("cookie") ?? "");
      },
    },
  });
  await client.auth.getClaims();
  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
