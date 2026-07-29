import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/User.js", () => {
  const findByIdAndUpdate = vi.fn();
  return { default: { findByIdAndUpdate }, User: { findByIdAndUpdate } };
});

import User from "../../models/User.js";
import { updateUserRole } from "../../controllers/auth.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateUserRole controller", () => {
  it("rejects an invalid role", async () => {
    const req = { params: { id: "u2" }, body: { role: "superadmin" }, user: { id: "u1" } };
    const res = mockRes();

    await updateUserRole(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("prevents an admin from changing their own role", async () => {
    const req = { params: { id: "u1" }, body: { role: "user" }, user: { id: "u1" } };
    const res = mockRes();

    await updateUserRole(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "You cannot change your own role" });
  });

  it("returns 404 when the target user doesn't exist", async () => {
    User.findByIdAndUpdate.mockReturnValue({ select: vi.fn().mockResolvedValue(null) });
    const req = { params: { id: "missing" }, body: { role: "admin" }, user: { id: "u1" } };
    const res = mockRes();

    await updateUserRole(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("updates the role of another user", async () => {
    User.findByIdAndUpdate.mockReturnValue({
      select: vi.fn().mockResolvedValue({ _id: "u2", role: "admin" }),
    });
    const req = { params: { id: "u2" }, body: { role: "admin" }, user: { id: "u1" } };
    const res = mockRes();

    await updateUserRole(req, res);

    expect(res.json).toHaveBeenCalledWith({ user: { _id: "u2", role: "admin" } });
  });
});
