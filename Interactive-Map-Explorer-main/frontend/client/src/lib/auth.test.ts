import { describe, expect, it } from "vitest";
import { getUserFromToken } from "./auth";

const NAME_ID = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";
const EMAIL = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";
const NAME = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name";
const ROLE = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

/** Builds an (unsigned) JWT - getUserFromToken only decodes the payload. */
function makeToken(payload: Record<string, unknown>): string {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "none", typ: "JWT" })}.${encode(payload)}.signature`;
}

const inOneHour = Math.floor(Date.now() / 1000) + 3600;
const anHourAgo = Math.floor(Date.now() / 1000) - 3600;

describe("getUserFromToken", () => {
  it("returns null when there is no token", () => {
    expect(getUserFromToken(null)).toBeNull();
    expect(getUserFromToken("")).toBeNull();
  });

  it("returns null for a malformed token", () => {
    expect(getUserFromToken("not-a-jwt")).toBeNull();
    expect(getUserFromToken("a.b.c")).toBeNull();
  });

  it("reads the .NET claim URIs", () => {
    const user = getUserFromToken(
      makeToken({
        [NAME_ID]: "user-1",
        [EMAIL]: "kareem@example.com",
        [NAME]: "كريم",
        [ROLE]: "Influencer",
        exp: inOneHour,
      })
    );

    expect(user).toEqual({
      id: "user-1",
      email: "kareem@example.com",
      fullName: "كريم",
      role: "Influencer",
    });
  });

  it("normalises the role casing", () => {
    expect(getUserFromToken(makeToken({ [NAME_ID]: "1", [ROLE]: "ADMIN", exp: inOneHour }))?.role).toBe("Admin");
    expect(getUserFromToken(makeToken({ [NAME_ID]: "1", [ROLE]: "influencer", exp: inOneHour }))?.role).toBe("Influencer");
  });

  it("defaults to the User role when the token has none", () => {
    expect(getUserFromToken(makeToken({ [NAME_ID]: "1", exp: inOneHour }))?.role).toBe("User");
  });

  it("treats an expired token as logged out", () => {
    expect(getUserFromToken(makeToken({ [NAME_ID]: "1", [ROLE]: "Admin", exp: anHourAgo }))).toBeNull();
  });

  it("returns null when the token has no user id", () => {
    expect(getUserFromToken(makeToken({ [ROLE]: "Admin", exp: inOneHour }))).toBeNull();
  });
});
