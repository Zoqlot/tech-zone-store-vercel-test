// The file responsible for inserting products into MongoDB.

require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");
const PRODUCTS = require("./data"); // The data we imported from data.js.

const seedProducts = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected!");

        // Insert products without creating duplicates
        for (const product of PRODUCTS) {
            await Product.updateOne(
                { id: product.id },
                { $set: product },
                { upsert: true }
            );
        }

        console.log("Products Seeded Successfully!");

    } catch (error) {
        console.error("Seeding Error:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.connection.close();
        console.log("MongoDB Connection Closed.");
    }
};

seedProducts();
