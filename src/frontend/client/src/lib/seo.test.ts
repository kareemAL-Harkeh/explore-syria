import { describe, expect, it } from "vitest";
import { absoluteUrl, buildMetaTags, buildTitle, trimDescription } from "./seo";

describe("trimDescription", () => {
  it("collapses whitespace and keeps short text", () => {
    expect(trimDescription("  Ancient   city \n of Palmyra ")).toBe("Ancient city of Palmyra");
  });

  it("cuts long text at a word boundary and adds an ellipsis", () => {
    const text = "word ".repeat(80);
    const result = trimDescription(text, 50);
    expect(result.length).toBeLessThanOrEqual(51);
    expect(result.endsWith("…")).toBe(true);
    expect(result).not.toMatch(/wor…$/);
  });

  it("handles empty values", () => {
    expect(trimDescription(null)).toBe("");
    expect(trimDescription(undefined)).toBe("");
  });
});

describe("buildTitle", () => {
  it("joins the non-empty parts", () => {
    expect(buildTitle("Palmyra", "", null, "Discover Syria")).toBe("Palmyra | Discover Syria");
  });
});

describe("absoluteUrl", () => {
  it("makes site paths absolute and refuses unsafe values", () => {
    expect(absoluteUrl("https://x.test", "/uploads/a.jpg")).toBe("https://x.test/uploads/a.jpg");
    expect(absoluteUrl("https://x.test", "https://cdn.test/a.jpg")).toBe("https://cdn.test/a.jpg");
    expect(absoluteUrl("https://x.test", "//evil.test/a.jpg")).toBeNull();
    expect(absoluteUrl("https://x.test", "javascript:alert(1)")).toBeNull();
    expect(absoluteUrl("https://x.test", null)).toBeNull();
  });
});

describe("buildMetaTags", () => {
  it("emits description, Open Graph and robots tags", () => {
    const tags = buildMetaTags({ title: "T", description: "D", path: "/places/x", noindex: true }, "https://x.test");
    const find = (key: string) => tags.find((tag) => tag.key === key)?.content;

    expect(find("description")).toBe("D");
    expect(find("og:title")).toBe("T");
    expect(find("og:url")).toBe("https://x.test/places/x");
    expect(find("robots")).toBe("noindex, nofollow");
    expect(find("og:image")).toBe("https://x.test/favicon.jpg");
  });

  it("skips description tags when there is no description", () => {
    const tags = buildMetaTags({ title: "T" }, "https://x.test");
    expect(tags.some((tag) => tag.key === "description")).toBe(false);
  });
});
