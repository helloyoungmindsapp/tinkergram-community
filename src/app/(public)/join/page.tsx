import type { Metadata } from "next";
import { Redirect } from "@/components/layout/Redirect";

/** Moved in V1: Join Community now lives at /register/. Kept so existing links keep working. */
export const metadata: Metadata = { title: "Join Community", robots: { index: false, follow: true } };

export default function MovedPage() {
  return <Redirect to="/register/" label="Join Community" />;
}
