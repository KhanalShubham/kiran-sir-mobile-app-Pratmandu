import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Review.js", () => {
  const findOneAndUpdate = vi.fn();
  return { default: { findOneAndUpdate }, Review: { findOneAndUpdate } };
});

import Review from "../../models/Review.js";
import { upsertReview } from "../../controllers/review.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("upsertReview", () => {
  it("rejects missing restaurantId or rating", async () => {
    const req = { body: {}, user: { id: "u1" } };
    const res = mockRes();

    await upsertReview(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects a rating out of the 1-5 range", async () => {
    const req = { body: { restaurantId: "r1", rating: 6 }, user: { id: "u1" } };
    const res = mockRes();

    await upsertReview(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("creates or updates the reviewer's review", async () => {
    Review.findOneAndUpdate.mockResolvedValue({ _id: "rev1", rating: 5 });
    const req = {
      body: { restaurantId: "r1", rating: 5, comment: "Great!" },
      user: { id: "u1" },
    };
    const res = mockRes();

    await upsertReview(req, res);

    expect(Review.findOneAndUpdate).toHaveBeenCalledWith(
      { userId: "u1", restaurantId: "r1" },
      { rating: 5, comment: "Great!" },
      { new: true, upsert: true }
    );
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
