// controllers/userController.js
const Order = require("../models/order.model.js");
const { ObjectId } = require("mongoose").Types;

// API 2: USER ORDERS
exports.getUserOrders = async (req, res) => {
  try {
    const { id } = req.params;
    const { status = null, page = 1, limit = 10 } = req.query;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: "Invalid user ID" });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = { userId: new ObjectId(id) };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      // Efficiently fetch current product info without N+1 queries
      .populate("items.productId", "name images stock");

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        error: "Failed to fetch orders",
        message: error.message,
      });
  }
};
