import { memoryOutbox } from "@/server/email";

let ipCounter = 0;
/** A fresh client IP per call so rate limits from one test don't affect another. */
export const freshIp = () => `10.0.${Math.floor(++ipCounter / 250)}.${ipCounter % 250}`;

export function validRegistration(overrides: Record<string, unknown> = {}) {
  return {
    studentName: "Aarav Sharma",
    age: 12,
    guardianName: "Priya Sharma",
    guardianEmail: "Priya.Sharma@Example.com",
    countryCode: "+91",
    phone: "98765 43210",
    city: "Pune",
    state: "Maharashtra",
    parentConcerns: "Wants to explore robotics. Concerned about screen time.",
    password: "correct horse battery",
    confirmPassword: "correct horse battery",
    confirmGuardian: true,
    acceptPolicies: true,
    ...overrides,
  };
}

/** Extracts the token from the most recent email containing `path?token=`. */
export function tokenFromLastEmail(pathName: string): string {
  for (let i = memoryOutbox.length - 1; i >= 0; i--) {
    const m = memoryOutbox[i].text.match(new RegExp(`${pathName}\\?token=([A-Za-z0-9_-]+)`));
    if (m) return m[1];
  }
  throw new Error(`No email with ${pathName} token`);
}
