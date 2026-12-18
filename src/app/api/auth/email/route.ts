import { NextResponse, type NextRequest } from "next/server";
import { routes } from "@/config/routes";
import { authCookies, developmentAuthConfig } from "@/lib/auth/config";
import { emailFlow, emailTokenCookie, validEmailToken } from "@/lib/auth/flow";
import { authPath, queryPath, returnPath } from "@/lib/auth/paths";

export function GET(request: NextRequest) {
  const config = developmentAuthConfig();
  if (!config) return new NextResponse(null, { status: 404 });

  const query = request.nextUrl.searchParams;
  const locale = query.get("locale") === "en" ? "en" : "az";
  const flow = emailFlow(query.get("flow"));
  const tokenHash = query.get("token_hash");
  const code = query.get("code");
  const flowId = query.get("sb_flow_id");
  const returnTo = returnPath(locale, query.get("returnTo"));
  const path = flow === "confirmation" ? routes.verifyEmail : flow === "recovery" ? routes.resetPassword : routes.signIn;
  const grant = !flow ? null : validEmailToken(tokenHash) ? `${flow}:hash:${tokenHash}`
    : validEmailToken(code) && (!flowId || /^[A-Za-z0-9_-]{1,128}$/.test(flowId)) ? `${flow}:code:${code}:${flowId ?? ""}` : null;
  const response = NextResponse.redirect(new URL(queryPath(authPath(locale, path), grant ? { returnTo } : { returnTo, status: "linkExpired" }), config.origin), {
    headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
  // An email scanner may open the URL. Consume the token only when the user submits the form.
  if (grant) {
    response.cookies.set(emailTokenCookie, grant, { ...authCookies(config.secure), maxAge: 15 * 60 });
    response.cookies.set("NEXT_LOCALE", locale, { path: "/", maxAge: 365 * 24 * 60 * 60, sameSite: "lax", secure: config.secure });
  }
  return response;
}
