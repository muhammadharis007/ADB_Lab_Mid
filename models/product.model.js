// models/product.model.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    brand: { type: String, required: true },
    rating: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
    stock: { type: Number, required: true, default: 0 },
    popularity: { type: Number, default: 0 },
    images: { type: [String], default: [] },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

// INDEXES - Translated from your strategy

// 1. Text Index for keyword search
productSchema.index(
  { name: "text", description: "text", brand: "text", tags: "text" },
  {
    name: "product_text_search",
    weights: { name: 10, brand: 8, tags: 5, description: 1 },
  }
);

// 2. Compound index for filtering and sorting
productSchema.index(
  { category: 1, price: 1, popularity: -1 },
  { name: "category_price_popularity_idx" }
);

// 3. Compound index for price-based sorting
productSchema.index(
  { price: 1, popularity: -1 },
  { name: "price_popularity_idx" }
);

// 4. Index for brand filtering
productSchema.index(
  { brand: 1, popularity: -1 },
  { name: "brand_popularity_idx" }
);

// 5. Index for rating-based queries
productSchema.index(
  { "rating.average": -1, "rating.count": -1 },
  { name: "rating_idx" }
);

// 6. Partial Index for Active (in-stock) Products
productSchema.index(
  { category: 1, price: 1, popularity: -1 },
  {
    name: "active_products_idx",
    partialFilterExpression: { stock: { $gt: 0 } },
  }
);

const Product = mongoose.model("Product", productSchema);
module.exports = Product;
