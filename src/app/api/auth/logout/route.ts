import { NextResponse, type NextRequest } from "next/server";
import { forbiddenOrigin, isSameOrigin } from "@/server/http";
import { logout } from "@/server/services/guardian-auth";
import { clearCookie, guardianCookieName } from "@/server/session";

/** Plain HTML form POST (works without JavaScript). Redirects home. */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return forbiddenOrigin();
  await logout(req.cookies.get(guardianCookieName())?.value);
  const res = NextResponse.redirect(new URL("/?signed-out=1", req.nextUrl), 303);
  clearCookie(res, guardianCookieName());
  return res;
}
