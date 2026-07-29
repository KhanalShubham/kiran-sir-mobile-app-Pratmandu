import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/User.js", () => {
  const findById = vi.fn();
  return { default: { findById }, User: { findById } };
});
vi.mock("bcrypt", () => ({
  default: { hash: vi.fn().mockResolvedValue("new-hash"), compare: vi.fn() },
}));

import bcrypt from "bcrypt";
import User from "../../models/User.js";
import { changeMyPassword } from "../../controllers/auth.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("changeMyPassword controller", () => {
  it("rejects a weak new password", async () => {
    const req = { user: { id: "u1" }, body: { currentPassword: "old", newPassword: "short" } };
    const res = mockRes();

    await changeMyPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects an incorrect current password", async () => {
    User.findById.mockResolvedValue({ passwordHash: "old-hash" });
    bcrypt.compare.mockResolvedValue(false);

    const req = {
      user: { id: "u1" },
      body: { currentPassword: "wrong", newPassword: "newpass1" },
    };
    const res = mockRes();

    await changeMyPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it("updates the password hash on success", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const user = { passwordHash: "old-hash", save };
    User.findById.mockResolvedValue(user);
    bcrypt.compare.mockResolvedValue(true);

    const req = {
      user: { id: "u1" },
      body: { currentPassword: "old", newPassword: "newpass1" },
    };
    const res = mockRes();

    await changeMyPassword(req, res);

    expect(user.passwordHash).toBe("new-hash");
    expect(save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ message: "Password updated" });
  });
});
