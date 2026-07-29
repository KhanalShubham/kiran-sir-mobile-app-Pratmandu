import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Review.js", () => {
  const find = vi.fn();
  return { default: { find }, Review: { find } };
});

import Review from "../../models/Review.js";
import { listByRestaurant, listAllReviews } from "../../controllers/review.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listByRestaurant", () => {
  it("returns reviews with the computed average rating", async () => {
    const populate = vi.fn().mockResolvedValue([{ rating: 4 }, { rating: 5 }]);
    const sort = vi.fn().mockReturnValue({ populate });
    Review.find.mockReturnValue({ sort });

    const req = { params: { restaurantId: "r1" } };
    const res = mockRes();

    await listByRestaurant(req, res);

    expect(res.json).toHaveBeenCalledWith({
      reviews: [{ rating: 4 }, { rating: 5 }],
      avgRating: 4.5,
      count: 2,
    });
  });

  it("returns a zero average when there are no reviews", async () => {
    const populate = vi.fn().mockResolvedValue([]);
    const sort = vi.fn().mockReturnValue({ populate });
    Review.find.mockReturnValue({ sort });

    const req = { params: { restaurantId: "r1" } };
    const res = mockRes();

    await listByRestaurant(req, res);

    expect(res.json).toHaveBeenCalledWith({ reviews: [], avgRating: 0, count: 0 });
  });
});

describe("listAllReviews", () => {
  it("returns all reviews populated with user and restaurant", async () => {
    const populate2 = vi.fn().mockResolvedValue([{ _id: "rev1" }]);
    const populate1 = vi.fn().mockReturnValue({ populate: populate2 });
    const sort = vi.fn().mockReturnValue({ populate: populate1 });
    Review.find.mockReturnValue({ sort });

    const res = mockRes();
    await listAllReviews({}, res);

    expect(res.json).toHaveBeenCalledWith({ reviews: [{ _id: "rev1" }] });
  });
});
