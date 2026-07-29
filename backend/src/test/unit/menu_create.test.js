import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/MenuItem.js", () => {
  const create = vi.fn();
  return { default: { create }, MenuItem: { create } };
});

import MenuItem from "../../models/MenuItem.js";
import { createMenuItem } from "../../controllers/menu.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createMenuItem", () => {
  it("rejects missing required fields", async () => {
    const req = { body: { name: "Momo" } };
    const res = mockRes();

    await createMenuItem(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("creates an item with defaults applied", async () => {
    MenuItem.create.mockResolvedValue({ _id: "m1" });
    const req = {
      body: { restaurantId: "r1", name: "Momo", category: "Snacks", price: "150" },
    };
    const res = mockRes();

    await createMenuItem(req, res);

    expect(MenuItem.create).toHaveBeenCalledWith({
      restaurantId: "r1",
      name: "Momo",
      category: "Snacks",
      price: 150,
      image: "",
      isAvailable: true,
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
