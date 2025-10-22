// test-suite.js
require("dotenv").config();
const mongoose = require("mongoose");
const inquirer = require("inquirer");
const chalk = require("chalk");
const connectDB = require("./config/db");

// Import all our models
const Product = require("./models/product.model");
const User = require("./models/user.model");
const Order = require("./models/order.model");

// --- Helper functions for a nice CLI output ---
const printHeader = (text) =>
  console.log(chalk.yellow.bold.underline(`\n--- ${text} ---\n`));
const printSuccess = (text) => console.log(chalk.green(text));
const printError = (text) => console.log(chalk.red(text));
const printJson = (data) => console.log(JSON.stringify(data, null, 2));

/**
 * Runs the main search aggregation pipeline.
 * This is a simplified version of the controller logic for testing.
 */
async function runSearch(params) {
  const pipeline = [];
  if (params.query) {
    pipeline.push({
      $search: {
        index: "default",
        text: {
          query: params.query,
          path: ["name", "description", "brand", "tags"],
          fuzzy: { maxEdits: 2 },
        },
      },
    });
    pipeline.push({ $addFields: { textScore: { $meta: "searchScore" } } });
  }
  const filters = { stock: { $gt: 0 } };
  if (params.category) filters.category = new RegExp(params.category, "i");
  if (params.minPrice || params.maxPrice) {
    filters.price = {
      $gte: params.minPrice || 0,
      $lte: params.maxPrice || Number.MAX_VALUE,
    };
  }
  pipeline.push({ $match: filters });

  if (params.sort) {
    pipeline.push({ $sort: params.sort });
  }

  pipeline.push({ $limit: 5 }); // Limit to 5 results for clean test output
  pipeline.push({
    $project: { name: 1, price: 1, category: 1, rating: 1, textScore: 1 },
  });

  console.time(chalk.cyan("Query Duration"));
  const products = await Product.aggregate(pipeline);
  console.timeEnd(chalk.cyan("Query Duration"));

  if (products.length === 0) {
    printError("No products found matching the criteria.");
  } else {
    printSuccess(`Found ${products.length} products:`);
    printJson(products);
  }
}

/**
 * Test Suite for Product Search
 */
async function testProductSearch() {
  const { testType } = await inquirer.prompt([
    {
      type: "list",
      name: "testType",
      message: "Which search feature do you want to test?",
      choices: [
        "1. Basic Keyword Search",
        "2. Similarity (Fuzzy) Search",
        "3. Filter by Category and Price",
        "4. Sorting by Price",
        "5. Hybrid Ranking (Relevance)",
        new inquirer.Separator(),
        "Back to Main Menu",
      ],
    },
  ]);

  switch (testType) {
    case "1. Basic Keyword Search":
      printHeader("Testing: Basic Keyword Search for 'laptop'");
      await runSearch({ query: "laptop" });
      break;
    case "2. Similarity (Fuzzy) Search":
      printHeader("Testing: Fuzzy Search for 'hedphone' (typo)");
      await runSearch({ query: "hedphone" });
      break;
    case "3. Filter by Category and Price":
      printHeader("Testing: Filter for 'Monitors' under 20000");
      await runSearch({
        query: "monitor",
        category: "Computers",
        maxPrice: 20000,
      });
      break;
    case "4. Sorting by Price":
      printHeader("Testing: Sorting cables by lowest price");
      await runSearch({ query: "cable", sort: { price: 1 } });
      break;
    case "5. Hybrid Ranking (Relevance)":
      printHeader(
        "Testing: Hybrid Ranking is the default sort. The controller logic is more complex, but this tests the base."
      );
      await runSearch({ query: "gaming keyboard" });
      break;
  }
  await testProductSearch(); // Loop back to the search menu
}

/**
 * Test fetching a user's orders
 */
async function testUserOrders() {
  printHeader("Testing: Fetching a User's Orders");
  const user = await User.findOne({ email: "alice@example.com" });
  if (!user) {
    printError(
      "Could not find sample user 'alice@example.com'. Please re-seed the database."
    );
    return;
  }
  printSuccess(`Found user Alice with ID: ${user._id}`);

  console.time(chalk.cyan("Query Duration"));
  const orders = await Order.find({ userId: user._id }).populate(
    "items.productId",
    "name price"
  );
  console.timeEnd(chalk.cyan("Query Duration"));

  if (orders.length === 0) {
    printError("No orders found for this user.");
  } else {
    printSuccess(`Found ${orders.length} order(s):`);
    printJson(orders);
  }
}

/**
 * Test fetching details of a single order
 */
async function testOrderDetails() {
  printHeader("Testing: Fetching Single Order Details");
  const order = await Order.findOne(); // Just grab the first order for the test
  if (!order) {
    printError("No orders found in the database. Please re-seed.");
    return;
  }
  printSuccess(`Found order with ID: ${order._id}`);

  console.time(chalk.cyan("Query Duration"));
  const detailedOrder = await Order.findById(order._id)
    .populate("userId", "name email")
    .populate("items.productId", "name");
  console.timeEnd(chalk.cyan("Query Duration"));

  printSuccess("Fetched detailed order:");
  printJson(detailedOrder);
}

/**
 * Runs the special aggregation pipeline from the requirements.
 */
async function runTopProductsAggregation() {
  printHeader("Running: Top 5 Products per Category (Last Month)");

  const oneMonthAgo = new Date();
  oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);

  const pipeline = [
    // Stage 1: Filter orders from the last 30 days
    { $match: { createdAt: { $gte: oneMonthAgo } } },
    // Stage 2: Deconstruct the products array
    { $unwind: "$items" },
    // Stage 3: Group by product_id and count total quantity purchased
    {
      $group: {
        _id: "$items.productId",
        total_purchased: { $sum: "$items.quantity" },
      },
    },
    // Stage 4: Sort by the total purchased in descending order
    { $sort: { total_purchased: -1 } },
    // Stage 5: Join with the products collection to get product details
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "product_details",
      },
    },
    // Stage 6: Deconstruct the product_details array
    { $unwind: "$product_details" },
    // Stage 7: Group by category and push the top products into an array
    {
      $group: {
        _id: "$product_details.category",
        products: {
          $push: {
            name: "$product_details.name",
            total_purchased: "$total_purchased",
          },
        },
      },
    },
    // Stage 8: For each category, get the top 5 products
    {
      $project: {
        _id: 0,
        category: "$_id",
        top_products: { $slice: ["$products", 5] },
      },
    },
  ];

  console.time(chalk.cyan("Query Duration"));
  const result = await Order.aggregate(pipeline);
  console.timeEnd(chalk.cyan("Query Duration"));

  if (result.length === 0) {
    printError(
      "No sales data found for the last month to generate the report."
    );
  } else {
    printSuccess("Aggregation Report Complete:");
    printJson(result);
  }
}

/**
 * Main menu for the test suite
 */
async function mainMenu() {
  const { action } = await inquirer.prompt([
    {
      type: "list",
      name: "action",
      message: "What would you like to test?",
      choices: [
        "1. Test Product Search Features",
        "2. Test Get User Orders API",
        "3. Test Get Order Details API",
        '4. Run "Top 5 Products" Aggregation',
        new inquirer.Separator(),
        "Exit",
      ],
    },
  ]);

  switch (action) {
    case "1. Test Product Search Features":
      await testProductSearch();
      break;
    case "2. Test Get User Orders API":
      await testUserOrders();
      break;
    case "3. Test Get Order Details API":
      await testOrderDetails();
      break;
    case '4. Run "Top 5 Products" Aggregation':
      await runTopProductsAggregation();
      break;
    case "Exit":
      await mongoose.disconnect();
      console.log(chalk.bold.magenta("\nGoodbye!\n"));
      process.exit(0);
  }
  // Loop back to the main menu
  await mainMenu();
}

/**
 * Start the application
 */
async function start() {
  console.log(chalk.bold.cyan("--- E-commerce Backend Test Suite ---"));
  await connectDB();
  await mainMenu();
}

start();
