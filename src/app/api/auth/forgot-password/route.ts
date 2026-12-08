import { NextResponse, type NextRequest } from "next/server";
import { clientIp, failureResponse, guardPost, serverError } from "@/server/http";
import { requestPasswordReset } from "@/server/services/guardian-auth";

export async function POST(req: NextRequest) {
  const g = await guardPost(req);
  if ("response" in g) return g.response;
  try {
    const res = await requestPasswordReset(g.body.email, clientIp(req));
    return res.ok ? NextResponse.json({ ok: true, message: res.message }) : failureResponse(res);
  } catch (err) {
    return serverError(err);
  }
}
