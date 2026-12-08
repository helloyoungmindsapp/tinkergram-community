import { NextResponse, type NextRequest } from "next/server";
import { clientIp, failureResponse, guardPost, serverError } from "@/server/http";
import { adminLogin } from "@/server/services/admin-auth";
import { setAdminCookie } from "@/server/session";

export async function POST(req: NextRequest) {
  const g = await guardPost(req);
  if ("response" in g) return g.response;
  try {
    const res = await adminLogin(g.body, clientIp(req));
    if (!res.ok) return failureResponse(res);
    const response = NextResponse.json({ ok: true });
    setAdminCookie(response, res.token, res.expiresAt);
    return response;
  } catch (err) {
    return serverError(err);
  }
}
