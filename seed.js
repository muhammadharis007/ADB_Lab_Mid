// seed.js (Corrected for the new dataset)
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

// Import all models
const Product = require("./models/product.model");
const User = require("./models/user.model");
const Order = require("./models/order.model");
const Review = require("./models/review.model");

const seedDatabase = async () => {
  await connectDB();

  try {
    console.log("--- Clearing existing data ---");
    await Promise.all([
      Product.deleteMany({}),
      User.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
    ]);
    console.log("Data cleared successfully.");

    // --- 1. SEED PRODUCTS FROM CSV ---
    const products = [];
    // IMPORTANT: Make sure your CSV file is named 'amazon.csv' in the /data folder
    const csvFilePath = path.join(__dirname, "data", "amazon.csv");

    await new Promise((resolve, reject) => {
      fs.createReadStream(csvFilePath)
        .pipe(csv())
        .on("data", (row) => {
          // --- MAPPING LOGIC FOR THE NEW DATASET ---
          const price = parseFloat(row.actual_price?.replace(/[^0-9.]/g, ""));
          const averageRating = parseFloat(row.rating) || 0;
          const ratingCount =
            parseInt(row.rating_count?.replace(/,/g, ""), 10) || 0;

          if (row.product_name && row.category && !isNaN(price) && price > 0) {
            products.push({
              name: row.product_name,
              description: row.about_product || "No description available.",
              category: row.category.split("|")[0].trim(),
              price: price,
              brand: "Not Specified", // CHANGED: 'brand' column does not exist in this dataset
              rating: {
                // UPGRADED: Using actual rating data from the file
                average: averageRating,
                count: ratingCount,
              },
              popularity: ratingCount, // UPGRADED: Using rating_count is better than a random number
              stock: Math.floor(Math.random() * 200) + 10,
              tags: row.product_name.split(" ").slice(0, 4),
            });
          }
        })
        .on("end", resolve)
        .on("error", reject);
    });

    console.log(`Parsed ${products.length} products from CSV.`);
    const seededProducts = await Product.insertMany(products); // Seed all products
    console.log(`--- ${seededProducts.length} Products seeded ---`);

    // --- 2. SEED SAMPLE USERS, ORDERS, AND REVIEWS (No changes here) ---
    const users = [
      {
        name: "Alice Johnson",
        email: "alice@example.com",
        passwordHash: "hashed_password_1",
      },
      {
        name: "Bob Smith",
        email: "bob@example.com",
        passwordHash: "hashed_password_2",
      },
    ];
    const seededUsers = await User.insertMany(users);
    console.log(`--- ${seededUsers.length} Users seeded ---`);

    if (seededProducts.length > 5 && seededUsers.length > 0) {
      const order = new Order({
        userId: seededUsers[0]._id,
        items: [
          {
            productId: seededProducts[0]._id,
            productName: seededProducts[0].name,
            price: seededProducts[0].price,
            quantity: 1,
            subtotal: seededProducts[0].price,
          },
          {
            productId: seededProducts[1]._id,
            productName: seededProducts[1].name,
            price: seededProducts[1].price,
            quantity: 2,
            subtotal: seededProducts[1].price * 2,
          },
        ],
        totalCost: seededProducts[0].price + seededProducts[1].price * 2,
        status: "delivered",
        shippingAddress: { address: "123 Test St", city: "Testville" },
      });
      await order.save();
      console.log("--- 1 Sample Order seeded ---");

      const review = new Review({
        productId: seededProducts[0]._id,
        userId: seededUsers[0]._id,
        userName: seededUsers[0].name,
        rating: 5,
        reviewText: "This product was amazing, highly recommended!",
        verified: true,
      });
      await review.save();
      console.log("--- 1 Sample Review seeded ---");
    }

    console.log("\nDatabase seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
