import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/User.js", () => {
  const findById = vi.fn();
  return { default: { findById }, User: { findById } };
});

import User from "../../models/User.js";
import { updateMe } from "../../controllers/auth.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateMe controller", () => {
  it("returns 404 when the user doesn't exist", async () => {
    User.findById.mockResolvedValue(null);
    const req = { user: { id: "u1" }, body: { fullname: "New" } };
    const res = mockRes();

    await updateMe(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("rejects an empty fullname", async () => {
    User.findById.mockResolvedValue({ fullname: "Old", save: vi.fn() });
    const req = { user: { id: "u1" }, body: { fullname: "   " } };
    const res = mockRes();

    await updateMe(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("updates fullname, phone, and address", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const user = { fullname: "Old", phone: "", address: "", save };
    User.findById.mockResolvedValue(user);

    const req = {
      user: { id: "u1" },
      body: { fullname: "New Name", phone: "98000000", address: "Kathmandu" },
    };
    const res = mockRes();

    await updateMe(req, res);

    expect(user.fullname).toBe("New Name");
    expect(user.phone).toBe("98000000");
    expect(user.address).toBe("Kathmandu");
    expect(save).toHaveBeenCalled();
  });
});
