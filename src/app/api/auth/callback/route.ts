import { NextResponse, type NextRequest } from "next/server";
import { routes } from "@/config/routes";
import { developmentAuthConfig } from "@/lib/auth/config";
import { authClient } from "@/lib/auth/session";
import { authPath, queryPath, returnPath } from "@/lib/auth/paths";

export async function GET(request: NextRequest) {
  const config = developmentAuthConfig();
  if (!config) return new NextResponse(null, { status: 404 });

  const query = request.nextUrl.searchParams;
  const locale = query.get("locale") === "en" ? "en" : "az";
  const destination = returnPath(locale, query.get("returnTo"));
  const code = query.get("code");
  const client = code ? await authClient(true) : null;
  const flowId = query.get("sb_flow_id") ?? undefined;
  const result = code && client ? await client.auth.exchangeCodeForSession(code, { flowId }) : null;
  const path = result?.data.session && !result.error ? destination
    : queryPath(authPath(locale, routes.signIn), { status: "callbackFailed", returnTo: destination });
  const response = NextResponse.redirect(new URL(path, config.origin), {
    headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
  response.cookies.set("NEXT_LOCALE", locale, { path: "/", maxAge: 365 * 24 * 60 * 60, sameSite: "lax", secure: config.secure });
  return response;
}
