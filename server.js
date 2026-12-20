
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// Middleware to read JSON data
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log("Method:", req.method);
    console.log("Endpoint:", req.originalUrl);
    console.log("Date and Time:", new Date());

    next();
});

// Import book routes
const bookRoutes = require("./routes/books");

// Use book routes
app.use("/api/books", bookRoutes);

// Invalid route handler
app.use((req, res) => {
    res.status(404).json({
        message: "API route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(err.status || 500).json({
        message: err.message || "Internal server error"
    });
});

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        app.listen(process.env.PORT || 5000, () => {
            console.log("Server running on port 5000");
        });
    })
    .catch((error) => {
        console.log("Database connection error:", error.message);
    });
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});