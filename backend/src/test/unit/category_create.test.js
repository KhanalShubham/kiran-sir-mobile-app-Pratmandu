import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Category.js", () => {
  const findOne = vi.fn();
  const create = vi.fn();
  return { default: { findOne, create }, Category: { findOne, create } };
});

import Category from "../../models/Category.js";
import { createCategory } from "../../controllers/category.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createCategory", () => {
  it("rejects an empty name", async () => {
    const req = { body: { name: "  " } };
    const res = mockRes();

    await createCategory(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects a duplicate name", async () => {
    Category.findOne.mockResolvedValue({ name: "Drinks" });
    const req = { body: { name: "Drinks" } };
    const res = mockRes();

    await createCategory(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
  });

  it("creates a category with a trimmed name", async () => {
    Category.findOne.mockResolvedValue(null);
    Category.create.mockResolvedValue({ _id: "c1", name: "Drinks" });
    const req = { body: { name: "  Drinks  " } };
    const res = mockRes();

    await createCategory(req, res);

    expect(Category.create).toHaveBeenCalledWith({ name: "Drinks" });
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
