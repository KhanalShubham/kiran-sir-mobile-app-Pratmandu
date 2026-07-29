import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/User.js", () => {
  const findById = vi.fn();
  return { default: { findById }, User: { findById } };
});

import User from "../../models/User.js";
import { me } from "../../controllers/auth.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("me controller", () => {
  it("returns 404 when the user no longer exists", async () => {
    User.findById.mockReturnValue({ select: vi.fn().mockResolvedValue(null) });
    const req = { user: { id: "u1" } };
    const res = mockRes();

    await me(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns the current user's profile", async () => {
    User.findById.mockReturnValue({
      select: vi.fn().mockResolvedValue({ _id: "u1", fullname: "A", email: "a@b.com" }),
    });
    const req = { user: { id: "u1" } };
    const res = mockRes();

    await me(req, res);

    expect(res.json).toHaveBeenCalledWith({
      user: { _id: "u1", fullname: "A", email: "a@b.com" },
    });
  });
});
