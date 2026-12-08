import { NextResponse, type NextRequest } from "next/server";
import { clientIp, failureResponse, guardPost, serverError } from "@/server/http";
import { completeAdminSetup } from "@/server/services/admin-auth";

export async function POST(req: NextRequest) {
  const g = await guardPost(req);
  if ("response" in g) return g.response;
  try {
    const res = await completeAdminSetup(g.body, clientIp(req));
    return res.ok ? NextResponse.json({ ok: true }) : failureResponse(res);
  } catch (err) {
    return serverError(err);
  }
}
