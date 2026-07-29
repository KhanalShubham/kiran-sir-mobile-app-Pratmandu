import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Restaurant.js", () => {
  const create = vi.fn();
  return { default: { create }, Restaurant: { create } };
});

import Restaurant from "../../models/Restaurant.js";
import { createRestaurant } from "../../controllers/restaurant.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createRestaurant", () => {
  it("rejects missing name or location", async () => {
    const req = { body: { name: "Momo House" } };
    const res = mockRes();

    await createRestaurant(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("creates a restaurant with trimmed fields", async () => {
    Restaurant.create.mockResolvedValue({ _id: "r1", name: "Momo House" });
    const req = { body: { name: "  Momo House  ", location: "  Kathmandu  ", rating: "4.5" } };
    const res = mockRes();

    await createRestaurant(req, res);

    expect(Restaurant.create).toHaveBeenCalledWith({
      name: "Momo House",
      location: "Kathmandu",
      rating: 4.5,
      coverImage: "",
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
