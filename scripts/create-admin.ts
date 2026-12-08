/**
 * Admin provisioning — the ONLY way to create a TinkerGram team account.
 * Run on the server (it needs DATABASE_URL and APP_URL):
 *
 *   npm run admin:create -- --email person@youngminds.app --name "Full Name" [--role ADMIN|SUPER_ADMIN|VIEWER]
 *
 * Prints a one-time setup link (valid 48 hours). Send it to the person over a
 * trusted channel; they choose their own password. No default passwords exist.
 * Running it again for an existing email re-issues a link and resets the password.
 */
import "dotenv/config";
import { parseArgs } from "node:util";
import { db } from "../src/server/db";
import { provisionAdmin } from "../src/server/services/admin-auth";

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    name: { type: "string" },
    role: { type: "string", default: "ADMIN" },
  },
});

async function main() {
  const role = String(values.role).toUpperCase();
  if (!values.email || !values.name || !["SUPER_ADMIN", "ADMIN", "VIEWER"].includes(role)) {
    console.error('Usage: npm run admin:create -- --email <email> --name "<name>" [--role ADMIN|SUPER_ADMIN|VIEWER]');
    process.exit(1);
  }
  const { setupUrl, created } = await provisionAdmin({ email: values.email, name: values.name, role: role as "ADMIN" });
  console.log(created ? "Admin account created." : "Existing admin: password reset and new setup link issued.");
  console.log(`\nOne-time setup link (expires in 48 hours):\n${setupUrl}\n`);
  await db().$disconnect();
}

main().catch(async (err) => {
  console.error(err instanceof Error ? err.message : err);
  await db().$disconnect();
  process.exit(1);
});
