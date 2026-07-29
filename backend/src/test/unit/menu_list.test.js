import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/MenuItem.js", () => {
  const find = vi.fn();
  return { default: { find }, MenuItem: { find } };
});

import MenuItem from "../../models/MenuItem.js";
import { listMenuItems } from "../../controllers/menu.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listMenuItems", () => {
  it("filters by restaurantId when provided", async () => {
    const sort = vi.fn().mockResolvedValue([{ name: "Momo" }]);
    MenuItem.find.mockReturnValue({ sort });
    const req = { query: { restaurantId: "r1" } };
    const res = mockRes();

    await listMenuItems(req, res);

    expect(MenuItem.find).toHaveBeenCalledWith({ restaurantId: "r1" });
    expect(res.json).toHaveBeenCalledWith({ menuItems: [{ name: "Momo" }] });
  });

  it("lists all items when no restaurantId is given", async () => {
    const sort = vi.fn().mockResolvedValue([]);
    MenuItem.find.mockReturnValue({ sort });
    const req = { query: {} };
    const res = mockRes();

    await listMenuItems(req, res);

    expect(MenuItem.find).toHaveBeenCalledWith({});
  });
});
