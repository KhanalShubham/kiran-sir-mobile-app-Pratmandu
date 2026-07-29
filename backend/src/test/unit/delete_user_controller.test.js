import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/User.js", () => {
  const findByIdAndDelete = vi.fn();
  return { default: { findByIdAndDelete }, User: { findByIdAndDelete } };
});

import User from "../../models/User.js";
import { deleteUser } from "../../controllers/auth.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("deleteUser controller", () => {
  it("prevents an admin from deleting their own account", async () => {
    const req = { params: { id: "u1" }, user: { id: "u1" } };
    const res = mockRes();

    await deleteUser(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("returns 404 when the user doesn't exist", async () => {
    User.findByIdAndDelete.mockResolvedValue(null);
    const req = { params: { id: "missing" }, user: { id: "u1" } };
    const res = mockRes();

    await deleteUser(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("deletes another user", async () => {
    User.findByIdAndDelete.mockResolvedValue({ _id: "u2" });
    const req = { params: { id: "u2" }, user: { id: "u1" } };
    const res = mockRes();

    await deleteUser(req, res);

    expect(res.json).toHaveBeenCalledWith({ message: "User deleted" });
  });
});
