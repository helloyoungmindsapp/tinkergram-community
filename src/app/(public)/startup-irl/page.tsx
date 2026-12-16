import type { Metadata } from "next";
import { Redirect } from "@/components/layout/Redirect";

/** Moved in V1: Startup IRL now lives at /#startup-irl. Kept so existing links keep working. */
export const metadata: Metadata = { title: "Startup IRL", robots: { index: false, follow: true } };

export default function MovedPage() {
  return <Redirect to="/#startup-irl" label="Startup IRL" />;
}
