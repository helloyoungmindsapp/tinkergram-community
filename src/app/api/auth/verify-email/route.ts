import { NextResponse, type NextRequest } from "next/server";
import { clientIp, failureResponse, guardPost, serverError } from "@/server/http";
import { verifyEmail } from "@/server/services/registration";

export async function POST(req: NextRequest) {
  const g = await guardPost(req);
  if ("response" in g) return g.response;
  try {
    const res = await verifyEmail(g.body.token, clientIp(req));
    return res.ok ? NextResponse.json({ ok: true, activated: res.activated }) : failureResponse(res);
  } catch (err) {
    return serverError(err);
  }
}
