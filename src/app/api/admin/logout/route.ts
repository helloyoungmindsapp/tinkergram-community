import { NextResponse, type NextRequest } from "next/server";
import { forbiddenOrigin, isSameOrigin } from "@/server/http";
import { adminLogout } from "@/server/services/admin-auth";
import { adminCookieName, clearCookie } from "@/server/session";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return forbiddenOrigin();
  await adminLogout(req.cookies.get(adminCookieName())?.value);
  const res = NextResponse.redirect(new URL("/admin/login", req.nextUrl), 303);
  clearCookie(res, adminCookieName());
  return res;
}
