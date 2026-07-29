import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Category.js", () => {
  const findById = vi.fn();
  return { default: { findById }, Category: { findById } };
});

import Category from "../../models/Category.js";
import { updateCategory } from "../../controllers/category.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateCategory", () => {
  it("returns 404 when the category doesn't exist", async () => {
    Category.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" }, body: { name: "New" } };
    const res = mockRes();

    await updateCategory(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("updates and saves the category name", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const category = { name: "Old", save };
    Category.findById.mockResolvedValue(category);

    const req = { params: { id: "c1" }, body: { name: "New" } };
    const res = mockRes();

    await updateCategory(req, res);

    expect(category.name).toBe("New");
    expect(save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ category });
  });
});
