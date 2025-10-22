// models/order.model.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const orderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        productName: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true },
      },
    ],
    totalCost: { type: Number, required: true },
    status: {
      type: String,
      required: true,
      enum: ["pending", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    shippingAddress: {
      address: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    paymentMethod: String,
  },
  { timestamps: true }
);

// INDEXES
orderSchema.index({ userId: 1, createdAt: -1 }, { name: "user_orders_idx" });
orderSchema.index(
  { "items.productId": 1, createdAt: -1 },
  { name: "product_purchases_idx" }
);
orderSchema.index({ status: 1, createdAt: -1 }, { name: "status_idx" });
orderSchema.index({ createdAt: -1 }, { name: "created_date_idx" });

const Order = mongoose.model("Order", orderSchema);
module.exports = Order;
