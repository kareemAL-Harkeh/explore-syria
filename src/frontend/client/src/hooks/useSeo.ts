import { useEffect } from "react";
import { applySeo, type SeoOptions } from "@/lib/seo";

/**
 * Sets the page title, description, canonical URL, Open Graph tags and JSON-LD.
 * The server already renders the same tags for the first load (crawlers and link previews);
 * this keeps them correct while the visitor navigates inside the app.
 */
export function useSeo(options: SeoOptions) {
  const key = JSON.stringify(options);

  useEffect(() => {
    applySeo(document, options, window.location.origin);
    // `key` captures every option, so the effect only re-runs when something actually changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
