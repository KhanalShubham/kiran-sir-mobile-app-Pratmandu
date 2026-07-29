import { describe, it, expect, vi, beforeEach } from "vitest";
import jwt from "jsonwebtoken";

vi.mock("../../models/User.js", () => {
  const findById = vi.fn();
  return { default: { findById }, User: { findById } };
});

import { protect } from "../../middleware/auth.js";
import User from "../../models/User.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  process.env.JWT_SECRET = "test-secret";
  vi.clearAllMocks();
});

describe("protect middleware", () => {
  it("rejects requests with no Authorization header", async () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = vi.fn();

    await protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an invalid/expired token", async () => {
    const req = { headers: { authorization: "Bearer not-a-real-token" } };
    const res = mockRes();
    const next = vi.fn();

    await protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid token" });
  });

  it("rejects when the token's user no longer exists", async () => {
    const token = jwt.sign({ id: "u1", role: "user" }, "test-secret");
    User.findById.mockReturnValue({ select: vi.fn().mockResolvedValue(null) });

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = vi.fn();

    await protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Account no longer exists" });
  });

  it("attaches req.user and calls next for a valid token", async () => {
    const token = jwt.sign({ id: "u1", role: "admin" }, "test-secret");
    User.findById.mockReturnValue({
      select: vi.fn().mockResolvedValue({ _id: "u1", role: "admin" }),
    });

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = vi.fn();

    await protect(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual({ id: "u1", role: "admin" });
  });
});
