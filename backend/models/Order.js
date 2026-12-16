
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        // Customer Information
        customerName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            required: true
        },

        country: {
            type: String,
            required: true
        },

        city: {
            type: String,
            required: true
        },

        fullAddress: {
            type: String,
            required: true
        },

        postalCode: {
            type: String,
            required: false
        },

        // Ordered Products
        items: [
            {
                productId: {
                    type: String,
                    required: true
                },

                name: {
                    type: String,
                    required: true
                },

                price: {
                    type: Number,
                    required: true
                },

                quantity: {
                    type: Number,
                    required: true,
                    min: 1
                }
            }
        ],

        // Payment Information
        paymentMethod: {
            type: String,
            required: true,
            enum: ["cash", "card"]
        },

        total: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            default: "pending",
            enum: ["pending", "processing", "completed", "cancelled"]
        }
    },
    { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema, "Orders");

module.exports = Order;
