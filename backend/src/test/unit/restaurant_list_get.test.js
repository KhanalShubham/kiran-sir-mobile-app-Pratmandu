import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Restaurant.js", () => {
  const find = vi.fn();
  const findById = vi.fn();
  return { default: { find, findById }, Restaurant: { find, findById } };
});

import Restaurant from "../../models/Restaurant.js";
import { listRestaurants, getRestaurant } from "../../controllers/restaurant.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listRestaurants", () => {
  it("returns restaurants sorted by newest", async () => {
    Restaurant.find.mockReturnValue({ sort: vi.fn().mockResolvedValue([{ name: "Momo House" }]) });
    const res = mockRes();

    await listRestaurants({}, res);

    expect(res.json).toHaveBeenCalledWith({ restaurants: [{ name: "Momo House" }] });
  });

  it("returns 500 on failure", async () => {
    Restaurant.find.mockReturnValue({ sort: vi.fn().mockRejectedValue(new Error("db down")) });
    const res = mockRes();

    await listRestaurants({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe("getRestaurant", () => {
  it("returns 404 when the restaurant doesn't exist", async () => {
    Restaurant.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" } };
    const res = mockRes();

    await getRestaurant(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns the restaurant when found", async () => {
    Restaurant.findById.mockResolvedValue({ _id: "r1", name: "Momo House" });
    const req = { params: { id: "r1" } };
    const res = mockRes();

    await getRestaurant(req, res);

    expect(res.json).toHaveBeenCalledWith({ restaurant: { _id: "r1", name: "Momo House" } });
  });
});
