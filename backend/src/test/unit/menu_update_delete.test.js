import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/MenuItem.js", () => {
  const findById = vi.fn();
  return { default: { findById }, MenuItem: { findById } };
});

import MenuItem from "../../models/MenuItem.js";
import { updateMenuItem, deleteMenuItem } from "../../controllers/menu.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateMenuItem", () => {
  it("returns 404 when the item doesn't exist", async () => {
    MenuItem.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" }, body: {} };
    const res = mockRes();

    await updateMenuItem(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("updates only the provided fields", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const item = { name: "Old", price: 100, save };
    MenuItem.findById.mockResolvedValue(item);

    const req = { params: { id: "m1" }, body: { price: 200 } };
    const res = mockRes();

    await updateMenuItem(req, res);

    expect(item.price).toBe(200);
    expect(item.name).toBe("Old");
    expect(save).toHaveBeenCalled();
  });
});

describe("deleteMenuItem", () => {
  it("returns 404 when the item doesn't exist", async () => {
    MenuItem.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" } };
    const res = mockRes();

    await deleteMenuItem(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("deletes an existing item", async () => {
    const deleteOne = vi.fn().mockResolvedValue(undefined);
    MenuItem.findById.mockResolvedValue({ deleteOne });

    const req = { params: { id: "m1" } };
    const res = mockRes();

    await deleteMenuItem(req, res);

    expect(deleteOne).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ ok: true });
  });
});
