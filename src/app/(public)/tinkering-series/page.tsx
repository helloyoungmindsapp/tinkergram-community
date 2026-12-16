import type { Metadata } from "next";
import { Redirect } from "@/components/layout/Redirect";

/** Moved in V1: Build Room now lives at /#build-room. Kept so existing links keep working. */
export const metadata: Metadata = { title: "Build Room", robots: { index: false, follow: true } };

export default function MovedPage() {
  return <Redirect to="/#build-room" label="Build Room" />;
}
