// routes/productRoutes.js
const express = require("express");
const router = express.Router();
const {
  searchProducts,
  getProductReviews,
} = require("../controllers/productController");

router.get("/search", searchProducts);
router.get("/:id/reviews", getProductReviews);

module.exports = router;
