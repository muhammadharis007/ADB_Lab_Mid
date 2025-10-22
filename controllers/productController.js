// controllers/productController.js
const Product = require("../models/product.model.js");
const Review = require("../models/review.model.js");

// Helper to cache max popularity for normalization
let maxPopularityCache = 1;
const updateMaxPopularity = async () => {
  const topProduct = await Product.findOne().sort({ popularity: -1 });
  maxPopularityCache = topProduct ? topProduct.popularity : 1;
  console.log(`Max popularity cache updated to: ${maxPopularityCache}`);
};
// Update cache on startup and then periodically (e.g., every hour)
setTimeout(updateMaxPopularity, 1000); // Initial update after 1s
setInterval(updateMaxPopularity, 1000 * 60 * 60);

// API 1: PRODUCT SEARCH
exports.searchProducts = async (req, res) => {
  try {
    const {
      query = "",
      category = null,
      minPrice = 0,
      maxPrice = Number.MAX_VALUE,
      sort = "relevance",
      page = 1,
      limit = 20,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const pipeline = [];

    // STAGE 1: Match with text search (if query provided)
    if (query) {
      pipeline.push({ $match: { $text: { $search: query } } });
      pipeline.push({ $addFields: { textScore: { $meta: "textScore" } } });
    }

    // STAGE 2: Filter by other criteria
    const filters = { stock: { $gt: 0 } };
    if (category) filters.category = new RegExp(category, "i");
    filters.price = { $gte: parseFloat(minPrice), $lte: parseFloat(maxPrice) };
    pipeline.push({ $match: filters });

    // STAGE 3: Calculate Hybrid Score
    const targetPrice = (parseFloat(minPrice) + parseFloat(maxPrice)) / 2;
    pipeline.push({
      $addFields: {
        normalizedPopularity: { $divide: ["$popularity", maxPopularityCache] },
        priceDistance: { $abs: { $subtract: ["$price", targetPrice] } },
        maxPriceDistance: parseFloat(maxPrice) - parseFloat(minPrice) || 1,
      },
    });
    pipeline.push({
      $addFields: {
        priceRelevance: {
          $subtract: [1, { $divide: ["$priceDistance", "$maxPriceDistance"] }],
        },
      },
    });
    const hybridScoreCalculation = {
      $add: [
        query ? { $multiply: ["$textScore", 0.4] } : 0,
        { $multiply: ["$priceRelevance", 0.3] },
        { $multiply: ["$normalizedPopularity", 0.3] },
      ],
    };
    pipeline.push({ $addFields: { hybridScore: hybridScoreCalculation } });

    // STAGE 4: Sorting
    let sortStage = {};
    switch (sort) {
      case "price_low":
        sortStage = { price: 1 };
        break;
      case "price_high":
        sortStage = { price: -1 };
        break;
      case "popularity":
        sortStage = { popularity: -1 };
        break;
      case "rating":
        sortStage = { "rating.average": -1, "rating.count": -1 };
        break;
      default:
        sortStage = { hybridScore: -1 };
    }
    pipeline.push({ $sort: sortStage });

    // STAGE 5: Pagination and Projection using $facet
    pipeline.push({
      $facet: {
        metadata: [{ $count: "total" }],
        data: [
          { $skip: skip },
          { $limit: parseInt(limit) },
          {
            $project: {
              name: 1,
              price: 1,
              brand: 1,
              rating: 1,
              images: 1,
              hybridScore: 1,
            },
          },
        ],
      },
    });

    const result = await Product.aggregate(pipeline);
    const products = result[0].data;
    const total = result[0].metadata[0] ? result[0].metadata[0].total : 0;

    res.json({
      success: true,
      data: {
        products,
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
      .json({ success: false, error: "Search failed", message: error.message });
  }
};

// API 3: PRODUCT REVIEWS
exports.getProductReviews = async (req, res) => {
  // Controller logic for getProductReviews...
};
