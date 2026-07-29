import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Category.js", () => {
  const find = vi.fn();
  return { default: { find }, Category: { find } };
});

import Category from "../../models/Category.js";
import { listCategories } from "../../controllers/category.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listCategories", () => {
  it("returns sorted categories", async () => {
    Category.find.mockReturnValue({ sort: vi.fn().mockResolvedValue([{ name: "Drinks" }]) });
    const res = mockRes();

    await listCategories({}, res);

    expect(res.json).toHaveBeenCalledWith({ categories: [{ name: "Drinks" }] });
  });

  it("returns 500 on failure", async () => {
    Category.find.mockReturnValue({ sort: vi.fn().mockRejectedValue(new Error("db down")) });
    const res = mockRes();

    await listCategories({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});
