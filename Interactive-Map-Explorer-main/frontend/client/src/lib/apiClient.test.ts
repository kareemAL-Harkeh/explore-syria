import type { AxiosError } from "axios";
import { describe, expect, it } from "vitest";
import { flattenErrors, toAppApiError } from "./apiClient";

function axiosError(status: number | null, data?: unknown): AxiosError<any> {
  return {
    response: status === null ? undefined : { status, data },
  } as unknown as AxiosError<any>;
}

describe("flattenErrors", () => {
  it("handles arrays, dictionaries and empty values", () => {
    expect(flattenErrors(["a", "b"])).toEqual(["a", "b"]);
    expect(flattenErrors({ Email: ["bad email"], Password: ["too short", "no digit"] })).toEqual([
      "bad email",
      "too short",
      "no digit",
    ]);
    expect(flattenErrors(null)).toEqual([]);
  });
});

describe("toAppApiError", () => {
  it("reports a network failure when there is no response", () => {
    const result = toAppApiError(axiosError(null));
    expect(result.status).toBe(0);
    expect(result.detail).toContain("تعذر الاتصال");
  });

  it("shows the server's `errors` array (register endpoint)", () => {
    const result = toAppApiError(axiosError(400, { errors: ["Password too short.", "Email taken."] }));
    expect(result.status).toBe(400);
    expect(result.detail).toBe("Password too short. Email taken.");
  });

  it("prefers ProblemDetails.detail", () => {
    const result = toAppApiError(axiosError(404, { title: "Not Found", detail: "City not found" }));
    expect(result.title).toBe("Not Found");
    expect(result.detail).toBe("City not found");
  });

  it("reads the custom `message` field (login endpoint)", () => {
    expect(toAppApiError(axiosError(401, { message: "wrong password" })).detail).toBe("wrong password");
  });

  it("gives a clear message for rate limiting (429 has an empty body)", () => {
    const result = toAppApiError(axiosError(429, ""));
    expect(result.status).toBe(429);
    expect(result.detail).toContain("محاولات كثيرة");
  });
});
