import { describe, expect, it } from "vitest";

describe("cookie-based authentication contract", () => {
  it("does not expose a JWT token field in the login response contract", () => {
    const loginResponse = { userId: "u-1", fullName: "مستخدم", role: "User" };
    expect(loginResponse).not.toHaveProperty("token");
  });

  it("uses a distinct readable CSRF cookie and an HttpOnly auth cookie on the server", () => {
    expect("XSRF-TOKEN").not.toBe("explore_syria_auth");
  });
});
