import * as ReviewModule from "../models/Review.js";

const Review = ReviewModule.default || ReviewModule.Review;

export async function listByRestaurant(req, res) {
  try {
    const { restaurantId } = req.params;
    const reviews = await Review.find({ restaurantId })
      .sort({ createdAt: -1 })
      .populate("userId", "fullname");

    const count = reviews.length;
    const avgRating = count
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10
      : 0;

    return res.json({ reviews, avgRating, count });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load reviews" });
  }
}

export async function listAllReviews(req, res) {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .populate("userId", "fullname email")
      .populate("restaurantId", "name");
    return res.json({ reviews });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load reviews" });
  }
}

export async function upsertReview(req, res) {
  try {
    const { restaurantId, rating, comment } = req.body;

    if (!restaurantId || !rating) {
      return res.status(400).json({ message: "restaurantId and rating required" });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "rating must be between 1 and 5" });
    }

    const review = await Review.findOneAndUpdate(
      { userId: req.user.id, restaurantId },
      { rating: Number(rating), comment: comment ? String(comment).trim() : "" },
      { new: true, upsert: true }
    );

    return res.status(201).json({ review });
  } catch (err) {
    return res.status(500).json({ message: "Failed to submit review" });
  }
}

export async function deleteReview(req, res) {
  try {
    const { id } = req.params;
    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    const isOwner = String(review.userId) === req.user.id;
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed" });
    }

    await review.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({ message: "Delete review failed" });
  }
}
