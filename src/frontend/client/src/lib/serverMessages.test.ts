import { beforeEach, describe, expect, it, vi } from "vitest";
import { localizeServerMessage } from "./serverMessages";

function setLanguage(language: "ar" | "en") {
  vi.stubGlobal("localStorage", { getItem: () => language });
}

describe("localizeServerMessage", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("translates new English API messages for Arabic users", () => {
    setLanguage("ar");
    expect(localizeServerMessage("Rating must be between 1 and 5.")).toBe("التقييم يجب أن يكون بين 1 و5.");
    expect(localizeServerMessage("A trip can have at most 100 stops.")).toBe("يمكن أن تحتوي الرحلة على 100 محطة كحد أقصى.");
  });

  it("keeps unknown messages untouched", () => {
    setLanguage("ar");
    expect(localizeServerMessage("Something else")).toBe("Something else");
  });

  it("still translates Arabic API messages for English users", () => {
    setLanguage("en");
    expect(localizeServerMessage("المنشور غير موجود.")).toBe("The post was not found.");
  });
});
