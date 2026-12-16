import type { Metadata } from "next";
import { Redirect } from "@/components/layout/Redirect";

/** Moved in V1: Ideas now lives at /submit-idea/. Kept so existing links keep working. */
export const metadata: Metadata = { title: "Ideas", robots: { index: false, follow: true } };

export default function MovedPage() {
  return <Redirect to="/submit-idea/" label="Submit an Idea" />;
}
