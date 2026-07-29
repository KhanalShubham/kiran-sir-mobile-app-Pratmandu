import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/MenuItem.js", () => {
  const findById = vi.fn();
  return { default: { findById }, MenuItem: { findById } };
});

import MenuItem from "../../models/MenuItem.js";
import { getMenuItem } from "../../controllers/menu.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getMenuItem", () => {
  it("returns 404 for a missing item", async () => {
    MenuItem.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" } };
    const res = mockRes();

    await getMenuItem(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns the item when found", async () => {
    MenuItem.findById.mockResolvedValue({ _id: "m1", name: "Momo" });
    const req = { params: { id: "m1" } };
    const res = mockRes();

    await getMenuItem(req, res);

    expect(res.json).toHaveBeenCalledWith({ menuItem: { _id: "m1", name: "Momo" } });
  });
});
