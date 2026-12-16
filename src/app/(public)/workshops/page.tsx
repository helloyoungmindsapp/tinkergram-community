import type { Metadata } from "next";
import { Redirect } from "@/components/layout/Redirect";

/** Moved in V1: Workshops now lives at /activities/#workshops. Kept so existing links keep working. */
export const metadata: Metadata = { title: "Workshops", robots: { index: false, follow: true } };

export default function MovedPage() {
  return <Redirect to="/activities/#workshops" label="Activities: workshops" />;
}
