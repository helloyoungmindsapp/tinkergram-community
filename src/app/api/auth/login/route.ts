import { NextResponse, type NextRequest } from "next/server";
import { clientIp, failureResponse, guardPost, serverError } from "@/server/http";
import { login } from "@/server/services/guardian-auth";
import { setGuardianCookie } from "@/server/session";

export async function POST(req: NextRequest) {
  const g = await guardPost(req);
  if ("response" in g) return g.response;
  try {
    const res = await login(g.body, clientIp(req));
    if (!res.ok) return failureResponse(res);
    // The session token goes only into the HttpOnly cookie, never into the JSON body.
    const response = NextResponse.json({ ok: true });
    setGuardianCookie(response, res.token, res.expiresAt);
    return response;
  } catch (err) {
    return serverError(err);
  }
}
