import { NextResponse, type NextRequest } from "next/server";
import { failureResponse, serverError } from "@/server/http";
import { exportMembersCsv, memberFilterSchema } from "@/server/services/admin-members";
import { currentAdmin } from "@/server/session";

/**
 * CSV download. Admin-only (role-checked in the service) and audited. The admin
 * cookie is SameSite=Strict, so other sites cannot trigger an export.
 */
export async function GET(req: NextRequest) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ ok: false, code: "UNAUTHENTICATED", message: "Please sign in." }, { status: 401 });
  try {
    const filters = memberFilterSchema.parse(Object.fromEntries(req.nextUrl.searchParams));
    const res = await exportMembersCsv(admin, filters);
    if (!res.ok) return failureResponse(res);
    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(res.csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tinkergram-members-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return serverError(err);
  }
}
