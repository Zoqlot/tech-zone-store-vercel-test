
const mongoose = require("mongoose");

// Define Product Schema
const productSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true,
            unique: true
        },

        name: {
            type: String,
            required: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                "gaming-pcs",
                "laptops",
                "monitors",
                "components",
                "accessories"
            ]
        },

        type: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        image: {
            type: String,
            required: false
        },

        specs: {
            type: [String],
            required: true
        }
    },
    { timestamps: true }
);

// Create Product Model
const Product = mongoose.model("Product", productSchema, "Products");

module.exports = Product;
