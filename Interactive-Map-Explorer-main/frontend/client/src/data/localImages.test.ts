import { describe, expect, it } from "vitest";
import { resolveImage, resolveImages } from "./localImages";

describe("image source resolution", () => {
  it("prefers a valid backend image URL", () => {
    expect(resolveImage("https://cdn.example.com/place.jpg", { p1: "/assets/fallback.jpg" }, "p1"))
      .toBe("https://cdn.example.com/place.jpg");
  });

  it("uses a local fallback when the backend image is missing", () => {
    expect(resolveImage(undefined, { p1: "/assets/fallback.jpg" }, "p1"))
      .toBe("/assets/fallback.jpg");
  });

  it("rejects executable URL schemes", () => {
    expect(resolveImage("javascript:alert(1)", { p1: "data:text/html,bad" }, "p1"))
      .toBeUndefined();
  });

  it("filters unsafe values from image galleries", () => {
    expect(resolveImages(null, { p1: ["/assets/one.jpg", "javascript:alert(1)", "https://cdn.example.com/two.jpg"] }, "p1"))
      .toEqual(["/assets/one.jpg", "https://cdn.example.com/two.jpg"]);
  });
});
