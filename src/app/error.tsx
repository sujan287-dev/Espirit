"use client";

import { StatusPage } from "@/components/sections/StatusPage";
import { FOOTER } from "@/content/copy";

/**
 * Any runtime error inside a page lands here instead of a blank "client-side exception" screen. Header and footer
 * stay (they live in the layout), and every link is a way back. No error copy exists yet (see LAUNCH.md), so the
 * page shows the wordmark, the site's pages and the CTA.
 */
export default function Error() {
  return <StatusPage title={FOOTER.wordmark} />;
}
