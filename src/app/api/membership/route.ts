import { type NextRequest } from "next/server";
import { clientIp, failureResponse, guardPost, serverError } from "@/server/http";
import { registerMember } from "@/server/services/membership";

export const dynamic = "force-dynamic";

/** POST /api/membership — saves a registration to the membership sheet. Write-only: there is no read endpoint. */
export async function POST(req: NextRequest) {
  try {
    const guarded = await guardPost(req);
    if ("response" in guarded) return guarded.response;
    const result = await registerMember(guarded.body, { ip: clientIp(req) });
    if (!result.ok) return failureResponse(result);
    return Response.json({ ok: true, reference: result.reference }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return serverError(err);
  }
}
