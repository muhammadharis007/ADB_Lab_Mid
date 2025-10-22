// models/user.model.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    location: {
      address: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    purchaseHistory: {
      totalOrders: { type: Number, default: 0 },
      totalSpent: { type: Number, default: 0 },
      lastOrderDate: Date,
      recentOrderIds: [{ type: Schema.Types.ObjectId, ref: "Order" }],
    },
    preferences: {
      categories: [String],
      priceRange: { min: Number, max: Number },
    },
  },
  { timestamps: true }
);

// INDEXES
userSchema.index({ email: 1 }, { unique: true, name: "email_unique_idx" });
userSchema.index(
  { "location.city": 1, "location.state": 1 },
  { name: "location_idx" }
);

const User = mongoose.model("User", userSchema);
module.exports = User;
