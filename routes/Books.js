
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Book = require("../models/Book");

// 1. GET ALL BOOKS
router.get("/", async (req, res, next) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1,
            parseInt(req.query.limit) || 10));

        const filter = {};

        if (req.query.author) {
            filter.author = {
                $regex: req.query.author,
                $options: "i"
            };
        }

        if (req.query.genre) {
            filter.genre = {
                $regex: req.query.genre,
                $options: "i"
            };
        }

        const totalBooks = await Book.countDocuments(filter);

        const books = await Book.find(filter)
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            totalBooks,
            currentPage: page,
            totalPages: Math.ceil(totalBooks / limit),
            books
        });

    } catch (error) {
        next(error);
    }
});

// 2. GET SINGLE BOOK
router.get("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid book ID"
            });
        }

        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json(book);

    } catch (error) {
        next(error);
    }
});

// 3. ADD NEW BOOK
router.post("/", async (req, res, next) => {
    try {
        const { title, author, price } = req.body;

        if (!title || !author || price === undefined ||
            price === null || price === "" ||
            !Number.isFinite(Number(price))) {
            return res.status(400).json({
                message: "Title, author and valid price are required"
            });
        }

        if (Number(price) < 0) {
            return res.status(400).json({
                message: "Price cannot be negative"
            });
        }

        const newBook = new Book(req.body);

        const savedBook = await newBook.save();

        res.status(201).json({
            message: "Book added successfully",
            book: savedBook
        });

    } catch (error) {
        next(error);
    }
});

// 4. UPDATE BOOK
router.put("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid book ID"
            });
        }

        const { title, author, price } = req.body;

        if (!title || !author || price === undefined ||
            price === null || price === "" ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0) {
            return res.status(400).json({
                message: "Title, author and valid price are required"
            });
        }

        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json({
            message: "Book updated successfully",
            book: updatedBook
        });

    } catch (error) {
        next(error);
    }
});

// 5. DELETE BOOK
router.delete("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid book ID"
            });
        }

        const deletedBook = await Book.findByIdAndDelete(
            req.params.id
        );

        if (!deletedBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json({
            message: "Book deleted successfully"
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
