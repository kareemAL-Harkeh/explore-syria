export const SITE_NAME = "Discover Syria";
export const DEFAULT_IMAGE_PATH = "/favicon.jpg";

export interface SeoOptions {
  title: string;
  description?: string | null;
  /** Site-relative path used for the canonical URL, for example "/places/palmyra". */
  path?: string;
  image?: string | null;
  type?: "website" | "article";
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | null;
}

export interface MetaTag {
  attr: "name" | "property";
  key: string;
  content: string;
}

/** One clean sentence for a meta description: collapsed whitespace, cut at a word boundary. */
export function trimDescription(text: string | null | undefined, max = 160): string {
  const flat = (text ?? "").replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;

  const cut = flat.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > max / 2 ? cut.slice(0, lastSpace) : cut;
  return `${base.replace(/[\s,.;:-]+$/, "")}…`;
}

/** Joins title parts with " | ", skipping empty ones. */
export function buildTitle(...parts: Array<string | null | undefined>): string {
  return parts.map((part) => part?.trim()).filter((part): part is string => Boolean(part)).join(" | ");
}

export function absoluteUrl(origin: string, pathOrUrl: string | null | undefined): string | null {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  if (pathOrUrl.startsWith("/") && !pathOrUrl.startsWith("//")) return `${origin}${pathOrUrl}`;
  return null;
}

export function buildMetaTags(options: SeoOptions, origin: string): MetaTag[] {
  const description = trimDescription(options.description);
  const image = absoluteUrl(origin, options.image) ?? `${origin}${DEFAULT_IMAGE_PATH}`;
  const url = `${origin}${options.path ?? "/"}`;

  const tags: MetaTag[] = [
    { attr: "name", key: "robots", content: options.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large" },
    { attr: "property", key: "og:site_name", content: SITE_NAME },
    { attr: "property", key: "og:type", content: options.type ?? "website" },
    { attr: "property", key: "og:title", content: options.title },
    { attr: "property", key: "og:url", content: url },
    { attr: "property", key: "og:image", content: image },
    { attr: "name", key: "twitter:card", content: "summary_large_image" },
    { attr: "name", key: "twitter:title", content: options.title },
    { attr: "name", key: "twitter:image", content: image },
  ];

  if (description) {
    tags.push(
      { attr: "name", key: "description", content: description },
      { attr: "property", key: "og:description", content: description },
      { attr: "name", key: "twitter:description", content: description },
    );
  }

  return tags;
}

function upsertMeta(doc: Document, tag: MetaTag) {
  let element = doc.head.querySelector<HTMLMetaElement>(`meta[${tag.attr}="${tag.key}"]`);
  if (!element) {
    element = doc.createElement("meta");
    element.setAttribute(tag.attr, tag.key);
    doc.head.appendChild(element);
  }
  element.setAttribute("content", tag.content);
}

/** Applies title, meta tags, canonical link and JSON-LD to the document (client-side navigation). */
export function applySeo(doc: Document, options: SeoOptions, origin: string): void {
  doc.title = options.title;
  buildMetaTags(options, origin).forEach((tag) => upsertMeta(doc, tag));

  let canonical = doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = doc.createElement("link");
    canonical.rel = "canonical";
    doc.head.appendChild(canonical);
  }
  canonical.href = `${origin}${options.path ?? "/"}`;

  const existing = doc.head.querySelector("script#seo-jsonld");
  if (options.jsonLd) {
    const script = existing ?? doc.createElement("script");
    script.id = "seo-jsonld";
    script.setAttribute("type", "application/ld+json");
    // "<" is escaped so the data can never close the script element.
    script.textContent = JSON.stringify(options.jsonLd).replace(/</g, "\\u003c");
    if (!existing) doc.head.appendChild(script);
  } else if (existing) {
    existing.remove();
  }
}
