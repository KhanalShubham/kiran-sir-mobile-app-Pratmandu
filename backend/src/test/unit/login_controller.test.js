import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/User.js", () => {
  const findOne = vi.fn();
  return { default: { findOne }, User: { findOne } };
});

vi.mock("bcrypt", () => ({
  default: { hash: vi.fn(), compare: vi.fn() },
}));

import bcrypt from "bcrypt";
import User from "../../models/User.js";
import { login } from "../../controllers/auth.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
  process.env.JWT_SECRET = "test-secret";
});

describe("login controller", () => {
  it("rejects when email/password are missing", async () => {
    const req = { body: {} };
    const res = mockRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects unknown emails with 401", async () => {
    User.findOne.mockResolvedValue(null);
    const req = { body: { email: "a@b.com", password: "password1" } };
    const res = mockRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid credentials" });
  });

  it("rejects a wrong password with 401", async () => {
    User.findOne.mockResolvedValue({ _id: "u1", passwordHash: "hashed-password" });
    bcrypt.compare.mockResolvedValue(false);

    const req = { body: { email: "a@b.com", password: "wrong-password" } };
    const res = mockRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it("returns a token for valid credentials", async () => {
    User.findOne.mockResolvedValue({
      _id: "u1",
      fullname: "A",
      email: "a@b.com",
      role: "user",
      passwordHash: "hashed-password",
    });
    bcrypt.compare.mockResolvedValue(true);

    const req = { body: { email: "a@b.com", password: "password1" } };
    const res = mockRes();

    await login(req, res);

    const payload = res.json.mock.calls[0][0];
    expect(payload).toHaveProperty("token");
    expect(payload.user.email).toBe("a@b.com");
  });
});
