import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Restaurant.js", () => {
  const findById = vi.fn();
  return { default: { findById }, Restaurant: { findById } };
});

import Restaurant from "../../models/Restaurant.js";
import { updateRestaurant, deleteRestaurant } from "../../controllers/restaurant.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateRestaurant", () => {
  it("returns 404 when the restaurant doesn't exist", async () => {
    Restaurant.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" }, body: {} };
    const res = mockRes();

    await updateRestaurant(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("updates the provided fields", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const restaurant = { name: "Old", rating: 3, save };
    Restaurant.findById.mockResolvedValue(restaurant);

    const req = { params: { id: "r1" }, body: { name: "New", rating: 4.8 } };
    const res = mockRes();

    await updateRestaurant(req, res);

    expect(restaurant.name).toBe("New");
    expect(restaurant.rating).toBe(4.8);
    expect(save).toHaveBeenCalled();
  });
});

describe("deleteRestaurant", () => {
  it("returns 404 when the restaurant doesn't exist", async () => {
    Restaurant.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" } };
    const res = mockRes();

    await deleteRestaurant(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("deletes an existing restaurant", async () => {
    const deleteOne = vi.fn().mockResolvedValue(undefined);
    Restaurant.findById.mockResolvedValue({ deleteOne });

    const req = { params: { id: "r1" } };
    const res = mockRes();

    await deleteRestaurant(req, res);

    expect(deleteOne).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ ok: true });
  });
});
