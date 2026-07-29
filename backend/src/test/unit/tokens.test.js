import { describe, it, expect, beforeEach, afterEach } from "vitest";
import jwt from "jsonwebtoken";
import { signToken } from "../../utils/tokens.js";

const ORIGINAL_ENV = { ...process.env };

describe("signToken", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_EXPIRES_IN = "1h";
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("signs a token containing the user id and role", () => {
    const token = signToken({ _id: "abc123", role: "admin" });
    const decoded = jwt.verify(token, "test-secret");

    expect(decoded.id).toBe("abc123");
    expect(decoded.role).toBe("admin");
  });

  it("defaults role to 'user' when not provided", () => {
    const token = signToken({ _id: "abc123" });
    const decoded = jwt.verify(token, "test-secret");

    expect(decoded.role).toBe("user");
  });

  it("throws when JWT_SECRET is missing", () => {
    delete process.env.JWT_SECRET;
    expect(() => signToken({ _id: "abc123" })).toThrow("JWT_SECRET missing");
  });
});
