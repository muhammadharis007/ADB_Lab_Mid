// models/review.model.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const reviewSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    reviewText: { type: String, required: true },
    helpful: {
      count: { type: Number, default: 0 },
      voters: [{ type: Schema.Types.ObjectId, ref: "User" }],
    },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// INDEXES
reviewSchema.index(
  { productId: 1, createdAt: -1 },
  { name: "product_reviews_idx" }
);
reviewSchema.index({ userId: 1, createdAt: -1 }, { name: "user_reviews_idx" });
reviewSchema.index(
  { productId: 1, rating: -1, "helpful.count": -1 },
  { name: "product_rating_helpful_idx" }
);
reviewSchema.index(
  { productId: 1, verified: 1, createdAt: -1 },
  { name: "verified_reviews_idx" }
);

const Review = mongoose.model("Review", reviewSchema);
module.exports = Review;
