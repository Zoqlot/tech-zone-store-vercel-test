require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Shared validation helpers
const isValidProductId = (id) =>
    typeof id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);

const isValidPrice = (price) =>
    typeof price === "number" && Number.isFinite(price) && price >= 0;

const isNonEmptyString = (value) =>
    typeof value === "string" && value.trim().length > 0;

const isValidEmail = (email) =>
    typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const isValidPhone = (phone) =>
    typeof phone === "string" && /^[+\d][\d\s()-]{5,19}$/.test(phone.trim());

const isValidSpecs = (specs) =>
    Array.isArray(specs) && specs.length > 0 && specs.every(isNonEmptyString);

// Test Route
app.get("/", (req, res) => {
    res.send("Welcome to Tech Zone Backend!");
});

const Product = require("./models/Product");
const Order = require("./models/Order");

// Connect on demand so the same Express app works locally and on Vercel.
// Mongoose reuses the connection across warm serverless invocations.
let dbConnection;
app.use(async (req, res, next) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            dbConnection = dbConnection || mongoose.connect(process.env.MONGODB_URI);
            await dbConnection;
        }
        next();
    } catch (error) {
        dbConnection = null;
        console.error("MongoDB Connection Error:", error.message);
        res.status(500).json({ message: "Database connection failed" });
    }
});

// Get All Products (optional category filter)
app.get("/api/products", async (req, res) => {
    try {
        const category = req.query.category;
        const products = await Product.find(category ? { category } : {});
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching products",
            error: error.message
        });
    }
});

// Get Single Product
app.get("/api/products/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidProductId(id)) {
            return res.status(400).json({ message: "Invalid product id format" });
        }

        const product = await Product.findOne({ id });
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching product",
            error: error.message
        });
    }
});

// Add Product
app.post("/api/products", async (req, res) => {
    try {
        const { id, name, category, type, price, specs } = req.body;

        if (!isValidProductId(id) || !isNonEmptyString(name) ||
            !isNonEmptyString(category) || !isNonEmptyString(type) ||
            !isValidPrice(price) || !isValidSpecs(specs)) {
            return res.status(400).json({
                message: "Valid id, name, category, type, non-negative numeric price, and non-empty specs are required"
            });
        }

        const product = await Product.create({
            id: id.trim(),
            name: name.trim(),
            category: category.trim(),
            type: type.trim(),
            price,
            specs: specs.map((spec) => spec.trim())
        });

        res.status(201).json(product);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "A product with this id already exists" });
        }
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({
            message: "Error adding product",
            error: error.message
        });
    }
});

// Update Product
app.put("/api/products/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { name, category, type, price, specs } = req.body;

        if (!isValidProductId(id)) {
            return res.status(400).json({ message: "Invalid product id format" });
        }

        if (!isNonEmptyString(name) || !isNonEmptyString(category) ||
            !isNonEmptyString(type) || !isValidPrice(price) || !isValidSpecs(specs)) {
            return res.status(400).json({
                message: "Valid name, category, type, non-negative numeric price, and non-empty specs are required"
            });
        }

        const product = await Product.findOneAndUpdate(
            { id },
            {
                name: name.trim(),
                category: category.trim(),
                type: type.trim(),
                price,
                specs: specs.map((spec) => spec.trim())
            },
            { returnDocument: "after", runValidators: true }
        );

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json(product);
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({
            message: "Error updating product",
            error: error.message
        });
    }
});

// Delete Product
app.delete("/api/products/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidProductId(id)) {
            return res.status(400).json({ message: "Invalid product id format" });
        }

        const product = await Product.findOneAndDelete({ id });
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({
            message: "Error deleting product",
            error: error.message
        });
    }
});

// Get All Orders
app.get("/api/orders", async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching orders",
            error: error.message
        });
    }
});

// Create Order
app.post("/api/orders", async (req, res) => {
    try {
        const {
            customerName, email, phone, country, city,
            fullAddress, postalCode, items, paymentMethod
        } = req.body;

        if (!isNonEmptyString(customerName) || !isValidEmail(email) ||
            !isValidPhone(phone) || !isNonEmptyString(country) ||
            !isNonEmptyString(city) || !isNonEmptyString(fullAddress) ||
            !isNonEmptyString(paymentMethod) ||
            !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Valid customer details, email, phone, payment method and at least one item are required"
            });
        }

        if (!["cash", "card"].includes(paymentMethod)) {
            return res.status(400).json({ message: "Payment method must be cash or card" });
        }

        const orderItems = [];
        let subtotal = 0;

        for (const item of items) {
            if (!item || !isValidProductId(item.productId) ||
                !Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    message: "Each item needs a valid productId and a quantity of at least 1"
                });
            }

            const product = await Product.findOne({ id: item.productId });
            if (!product) {
                return res.status(400).json({
                    message: `Invalid product id: ${item.productId}`
                });
            }

            orderItems.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });
            subtotal += product.price * item.quantity;
        }

        const order = await Order.create({
            customerName: customerName.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            country: country.trim(),
            city: city.trim(),
            fullAddress: fullAddress.trim(),
            postalCode: isNonEmptyString(postalCode) ? postalCode.trim() : undefined,
            items: orderItems,
            paymentMethod,
            total: subtotal + 100
        });

        res.status(201).json(order);
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({
            message: "Error creating order",
            error: error.message
        });
    }
});

// Handle invalid JSON bodies
app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({ message: "Invalid JSON request body" });
    }
    next(error);
});

// Local development only. Vercel imports the exported Express app.
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;
