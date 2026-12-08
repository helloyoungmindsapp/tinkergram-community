import { db } from "../db";

/**
 * What a signed-in guardian may see: their own record and their own students.
 * Explicit `select`s keep password hashes and internal ids out of the result.
 */
export async function getGuardianOverview(guardianId: string) {
  return db().guardian.findUnique({
    where: { id: guardianId },
    select: {
      fullName: true,
      email: true,
      phone: true,
      emailVerifiedAt: true,
      createdAt: true,
      students: {
        orderBy: { createdAt: "asc" },
        select: {
          memberId: true,
          fullName: true,
          age: true,
          city: true,
          state: true,
          parentConcerns: true,
          membershipStatus: true,
          activatedAt: true,
          createdAt: true,
          consents: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { consentStatus: true, policyVersion: true, consentTimestamp: true, verificationTimestamp: true },
          },
        },
      },
    },
  });
}

export type GuardianOverview = NonNullable<Awaited<ReturnType<typeof getGuardianOverview>>>;
