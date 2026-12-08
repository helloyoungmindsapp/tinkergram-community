import { NextResponse, type NextRequest } from "next/server";
import { clientIp, failureResponse, guardPost, serverError } from "@/server/http";
import { resetPassword } from "@/server/services/guardian-auth";
import { clearCookie, guardianCookieName } from "@/server/session";

export async function POST(req: NextRequest) {
  const g = await guardPost(req);
  if ("response" in g) return g.response;
  try {
    const res = await resetPassword(g.body, clientIp(req));
    if (!res.ok) return failureResponse(res);
    const response = NextResponse.json({ ok: true });
    clearCookie(response, guardianCookieName());
    return response;
  } catch (err) {
    return serverError(err);
  }
}
