# E-commerce Marketplace Backend

This project is a robust backend solution for an e-commerce marketplace, built with Node.js, Express, and MongoDB. It features a scalable database schema, a comprehensive RESTful API, and a powerful search engine capable of keyword, fuzzy (typo-tolerant), and hybrid relevance-based ranking.

## ✨ Key Features

- **Advanced Search API**: Implements a sophisticated search with:
  - **Keyword Search**: Standard text search across multiple fields.
  - **Fuzzy Search**: Tolerant to typos and misspellings (e.g., "hedphone" finds "headphone") using MongoDB Atlas Search.
  - **Hybrid Ranking**: Ranks results using a weighted formula that combines text relevance, product popularity, and price relevance to the user's budget.
- **Scalable MongoDB Schema**: Thoughtfully designed with a mix of embedded and referenced documents to optimize for performance and data integrity.
- **RESTful API**: Well-defined endpoints for managing products, users, and orders.
- **Optimized Indexing**: Includes a comprehensive indexing strategy to ensure fast query performance across the application.
- **Data Seeding**: A simple-to-use script to populate the database with a large dataset from a CSV file for realistic testing.
- **Aggregation Pipeline**: A powerful pipeline to generate business intelligence reports, such as finding top-selling products by category.

## 🚀 Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Search**: MongoDB Atlas Search
- **Environment Variables**: Dotenv

## 📂 Project Structure

```
ecommerce-backend/
├── config/             # Database connection logic
├── controllers/        # Business logic for API endpoints
├── data/               # For the CSV dataset
├── models/             # Mongoose schemas and models
├── routes/             # API route definitions
├── .env                # Environment variables (secret keys, DB URI)
├── .gitignore          # Files to ignore for Git
├── package.json        # Project dependencies and scripts
├── seed.js             # Script to populate the database
└── server.js           # Main application entry point
```

## ⚙️ Setup and Installation

Follow these steps to get the project up and running on your local machine.

### 1. Prerequisites

- [Node.js](https://nodejs.org/en/) (v16 or later recommended)
- `npm` (comes with Node.js)
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account

### 2. Clone the Repository

```bash
git clone https://github.com/your-username/ecommerce-backend.git
cd ecommerce-backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Set Up Environment Variables

Create a file named `.env` in the root of the project and add your MongoDB Atlas connection string.

```ini
# .env
MONGO_URI=mongodb+srv://<your_username>:<your_password>@<your_cluster_url>/ecommerce?retryWrites=true&w=majority
```

### 5. Configure MongoDB Atlas

For the application to work correctly, you need to configure three things in your Atlas account:

**A. Create a Database User:**

- In your Atlas dashboard, go to `Database Access`.
- Click `Add New Database User`.
- Create a user with a secure password and give it `Read and write to any database` permissions. This is the username and password for your `MONGO_URI`.

**B. Whitelist Your IP Address:**

- Go to `Network Access`.
- Click `Add IP Address`.
- For development, the easiest option is to click `ALLOW ACCESS FROM ANYWHERE`.

**C. Create an Atlas Search Index (Crucial for Fuzzy Search):**

- Go to the `Search` tab for your cluster.
- Click `Create Search Index` and choose the `JSON Editor`.
- Select the `ecommerce` database and `products` collection.
- Name the index `default`.
- Paste the following JSON configuration and create the index:
  ```json
  {
    "mappings": {
      "dynamic": true,
      "fields": {
        "name": { "type": "string", "analyzer": "lucene.standard" },
        "brand": { "type": "string", "analyzer": "lucene.keyword" },
        "description": { "type": "string", "analyzer": "lucene.standard" },
        "tags": { "type": "string", "analyzer": "lucene.standard" }
      }
    }
  }
  ```

## 🚀 Running the Application

### 1. Add the Dataset

- Download an e-commerce dataset (e.g., [this one from Kaggle](https://www.kaggle.com/datasets/karkavelrajaj/amazon-sales-dataset)).
- Place the CSV file inside the `/data` directory.
- **Important:** Rename the CSV file to `amazon.csv` or update the filename in the `seed.js` script.

### 2. Seed the Database

This command will clear all existing data and populate your database with products, users, and sample orders from the CSV file.

```bash
npm run seed
```

### 3. Start the Server

````bash
npm start```

The server will be running on `http://localhost:3000`.

## 📖 API Endpoints

Here are the main endpoints you can test in your browser or with an API client.

#### 1. Product Search

-   **Endpoint**: `GET /api/products/search`
-   **Description**: The main search endpoint with support for filtering, sorting, and pagination.
-   **Query Parameters**:
    -   `query` (string): Search term (e.g., `laptop`).
    -   `category` (string): Filter by category (e.g., `Computers`).
    -   `minPrice`, `maxPrice` (number): Filter by a price range.
    -   `sort` (string): `relevance`, `price_low`, `price_high`, `rating`.
    -   `page`, `limit` (number): For pagination.
-   **Examples**:
    -   **Fuzzy Search**: `http://localhost:3000/api/products/search?query=hedphone`
    -   **Filtered & Sorted**: `http://localhost:3000/api/products/search?category=Electronics&maxPrice=5000&sort=price_low`

#### 2. Get User's Order History

-   **Endpoint**: `GET /api/users/:id/orders`
-   **Description**: Fetches all orders for a specific user.
-   **Example**: `http://localhost:3000/api/users/60c72b2f9b1d8e001c8e4d8a/orders`

#### 3. Get Details for a Single Order

-   **Endpoint**: `GET /api/orders/:id`
-   **Description**: Fetches a single order with populated user and product details.
-   **Example**: `http://localhost:3000/api/orders/60c72b3a9b1d8e001c8e4d8c`

#### 4. (Test) Top Products Report

-   **Endpoint**: `GET /api/orders/reports/top-products`
-   **Description**: A test endpoint to run the aggregation pipeline that finds the top 5 most purchased products per category in the last month.
-   **Example**: `http://localhost:3000/api/orders/reports/top-products`

## ⚖️ License

This project is licensed under the MIT License.
````
