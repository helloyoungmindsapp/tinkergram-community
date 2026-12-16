import type { Metadata } from "next";
import { Redirect } from "@/components/layout/Redirect";

/** Moved in V1: What's Happening now lives at /activities/#events. Kept so existing links keep working. */
export const metadata: Metadata = { title: "What's Happening", robots: { index: false, follow: true } };

export default function MovedPage() {
  return <Redirect to="/activities/#events" label="Activities: events" />;
}
