// controllers/orderController.js
const Order = require("../models/order.model.js");
const { ObjectId } = require("mongoose").Types;
const User = require("../models/user.model.js");
const Product = require("../models/product.model.js");

// API 4: ORDER DETAILS
exports.getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid order ID" });
    }

    const order = await Order.findById(id)
      // Populate user info and current product details
      .populate("userId", "name email")
      .populate("items.productId", "name images stock price");

    if (!order) {
      return res.status(404).json({ success: false, error: "Order not found" });
    }

    res.json({ success: true, data: { order } });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch order",
      message: error.message,
    });
  }
};
