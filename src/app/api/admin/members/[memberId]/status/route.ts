import { NextResponse, type NextRequest } from "next/server";
import { failureResponse, guardPost, serverError } from "@/server/http";
import { updateMembershipStatus } from "@/server/services/admin-members";
import { currentAdmin } from "@/server/session";

export async function POST(req: NextRequest, { params }: { params: Promise<{ memberId: string }> }) {
  const g = await guardPost(req);
  if ("response" in g) return g.response;
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ ok: false, code: "UNAUTHENTICATED", message: "Please sign in." }, { status: 401 });
  try {
    const res = await updateMembershipStatus(admin, (await params).memberId, g.body);
    return res.ok ? NextResponse.json({ ok: true }) : failureResponse(res);
  } catch (err) {
    return serverError(err);
  }
}
