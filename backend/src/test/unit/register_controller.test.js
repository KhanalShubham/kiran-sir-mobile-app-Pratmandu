import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/User.js", () => {
  const findOne = vi.fn();
  const create = vi.fn();
  return { default: { findOne, create }, User: { findOne, create } };
});

vi.mock("bcrypt", () => ({
  default: { hash: vi.fn().mockResolvedValue("hashed-password"), compare: vi.fn() },
}));

import bcrypt from "bcrypt";
import User from "../../models/User.js";
import { register } from "../../controllers/auth.controller.js";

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

describe("register controller", () => {
  it("rejects when required fields are missing", async () => {
    const req = { body: { fullname: "", email: "", password: "" } };
    const res = mockRes();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects an invalid email address", async () => {
    const req = { body: { fullname: "A", email: "not-an-email", password: "password1" } };
    const res = mockRes();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Enter a valid email address" });
  });

  it("rejects a weak password", async () => {
    const req = { body: { fullname: "A", email: "a@b.com", password: "short" } };
    const res = mockRes();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects when the email is already registered", async () => {
    User.findOne.mockResolvedValue({ _id: "existing" });
    const req = { body: { fullname: "A", email: "a@b.com", password: "password1" } };
    const res = mockRes();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
  });

  it("creates a user and returns a token on success", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({ _id: "u1", fullname: "A", email: "a@b.com", role: "user" });

    const req = { body: { fullname: "A", email: "a@b.com", password: "password1" } };
    const res = mockRes();

    await register(req, res);

    expect(bcrypt.hash).toHaveBeenCalledWith("password1", 10);
    expect(res.status).toHaveBeenCalledWith(201);
    const payload = res.json.mock.calls[0][0];
    expect(payload).toHaveProperty("token");
    expect(payload.user.email).toBe("a@b.com");
  });
});
