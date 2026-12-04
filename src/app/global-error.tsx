"use client";

import "./globals.css";
import { StatusPage } from "@/components/sections/StatusPage";
import { FOOTER } from "@/content/copy";

/** Last resort, used only if the root layout itself fails: the same page as error.tsx, with its own <html>. */
export default function GlobalError() {
  return (
    <html lang="en">
      <body>
        <StatusPage title={FOOTER.wordmark} />
      </body>
    </html>
  );
}
