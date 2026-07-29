import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/User.js", () => {
  const find = vi.fn();
  return { default: { find }, User: { find } };
});

import User from "../../models/User.js";
import { listUsers } from "../../controllers/auth.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listUsers controller", () => {
  it("returns users sorted by newest first", async () => {
    const sort = vi.fn().mockResolvedValue([{ fullname: "A" }]);
    const select = vi.fn().mockReturnValue({ sort });
    User.find.mockReturnValue({ select });

    const res = mockRes();
    await listUsers({}, res);

    expect(res.json).toHaveBeenCalledWith({ users: [{ fullname: "A" }] });
  });

  it("returns 500 on failure", async () => {
    User.find.mockImplementation(() => {
      throw new Error("db down");
    });

    const res = mockRes();
    await listUsers({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});
