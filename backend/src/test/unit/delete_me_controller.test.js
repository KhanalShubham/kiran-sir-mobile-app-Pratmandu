import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/User.js", () => {
  const findById = vi.fn();
  return { default: { findById }, User: { findById } };
});
vi.mock("bcrypt", () => ({
  default: { hash: vi.fn(), compare: vi.fn() },
}));

import bcrypt from "bcrypt";
import User from "../../models/User.js";
import { deleteMe } from "../../controllers/auth.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("deleteMe controller", () => {
  it("requires a password to confirm deletion", async () => {
    const req = { user: { id: "u1" }, body: {} };
    const res = mockRes();

    await deleteMe(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects an incorrect password", async () => {
    User.findById.mockResolvedValue({ passwordHash: "hash" });
    bcrypt.compare.mockResolvedValue(false);

    const req = { user: { id: "u1" }, body: { password: "wrong" } };
    const res = mockRes();

    await deleteMe(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it("deletes the account on a correct password", async () => {
    const deleteOne = vi.fn().mockResolvedValue(undefined);
    User.findById.mockResolvedValue({ passwordHash: "hash", deleteOne });
    bcrypt.compare.mockResolvedValue(true);

    const req = { user: { id: "u1" }, body: { password: "correct" } };
    const res = mockRes();

    await deleteMe(req, res);

    expect(deleteOne).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ message: "Account deleted" });
  });
});
