import type { Metadata } from "next";
import { Redirect } from "@/components/layout/Redirect";

/** Moved in V1: Challenges now lives at /activities/#challenges. Kept so existing links keep working. */
export const metadata: Metadata = { title: "Challenges", robots: { index: false, follow: true } };

export default function MovedPage() {
  return <Redirect to="/activities/#challenges" label="Activities: challenges" />;
}
