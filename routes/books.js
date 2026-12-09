const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET /api/books — Get all books with optional search (author, genre) and pagination
router.get('/', async (req, res, next) => {
  try {
    const { author, genre, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (author) filter.author = { $regex: author, $options: 'i' };
    if (genre) filter.genre = { $regex: genre, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter).skip(skip).limit(parseInt(limit));

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
      books
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/books/:id — Get a single book by ID
router.get('/:id', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json(book);
  } catch (err) {
    next(err);
  }
});

// POST /api/books — Add a new book
router.post('/', async (req, res, next) => {
  try {
    const { title, author, genre, description, coverTheme, price, publishedDate, inStock } = req.body;

    if (!title || !author || price == null)
      return res.status(400).json({ error: 'title, author, and price are required' });

    const book = await Book.create({ title, author, genre, description, coverTheme, price, publishedDate, inStock });
    res.status(201).json(book);
  } catch (err) {
    next(err);
  }
});

// PUT /api/books/:id — Update an existing book by ID
router.put('/:id', async (req, res, next) => {
  try {
    const { title, author, price } = req.body;

    if (title === '' || author === '' || price === '')
      return res.status(400).json({ error: 'title, author, and price cannot be empty' });

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json(book);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/books/:id — Delete a book by ID
router.delete('/:id', async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json({ message: 'Book deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
