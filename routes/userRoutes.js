// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const { getUserOrders } = require("../controllers/userController");

router.get("/:id/orders", getUserOrders);

module.exports = router;
