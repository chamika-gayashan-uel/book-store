import express, { Request, Response, NextFunction } from 'express';
import { Book } from '../models/bookModel';
import { Purchases } from '../models/purchaseModel';
import { authHandler } from '../middleware/authHandler';
import fs from "fs";

const router = express.Router();

// Route to create and save a new book
router.post("/create", authHandler, async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extract book data and authenticated user ID
    const { title, isbn, category, price, publisher, publicationYear,
      pages, language, description, userId } = req.body;

    // Validate required fields
    if (!title || !category || !price) {
      return res.status(400).send({
        message: "Send all required fields",
      });
    }

    // Prepare book data with author set to logged-in user
    const newBook = {
      title, isbn, category, price, publisher, publicationYear,
      pages, language, description, author: userId
    };

    // Save book to database
    const book = await Book.create(newBook);

    // Save cover image if provided (base64 format)
    if (req.body.coverImage) {
      const buffer = Buffer.from(req.body.coverImage, "base64");
      fs.writeFileSync(`uploads/${book._id}.jpg`, buffer);
    }

    // Send success response
    return res.status(201).json({
      success: true,
      book,
    });

  } catch (error: any) {
    // Handle unexpected errors
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
});


router.post('/delete', authHandler, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, id } = req.body;

    if (
      !id) {
      return res.status(400).send({
        message: 'Send all required fields',
      });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(400).send({
        message: 'Book not found',
      });
    }

    if (book.author != userId) {
      return res.status(400).send({
        message: 'Unauthorized user',
      });
    }

    fs.rmSync(`uploads/${book._id}.jpg`);

    await Book.findByIdAndDelete(id)

    return res.status(201).json({
      success: true,
    });

  } catch (error: any) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
});

// Route for Get All Books from database
router.get('/', async (request, response) => {
  try {
    // Fetch all books with selected fields
    const books = await Book.find()
      .select("coverImage price title")
      .populate("author", "email firstName lastName")
      .exec();

    // Send successful response with books list
    return response.status(200).json({
      books,
    });
  } catch (error: any) {
    // Log error message for debugging
    console.log(error.message);

    // Send internal server error response
    response.status(500).send({ message: error.message });
  }
});


// Route for Get One Book from database by id
// GET a book by its ID
router.get('/:id', authHandler, async (request, response) => {
  try {
    // Extract book ID from request parameters
    const { id } = request.params;

    // Find the book by ID and populate author details
    const book = await Book.findById(id)
      .populate("author", "firstName lastName")
      .exec();

    // Send successful response with book data
    return response.status(200).json({
      success: true,
      book
    });
  } catch (error: any) {
    // Log error message for debugging
    console.log(error.message);

    // Send internal server error response
    response.status(500).send({ message: error.message });
  }
});


// Route to update an existing book
router.put("/update/:id", authHandler, async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get book ID from URL params
    const { id } = req.params;

    // Extract updated book data from request body
    const { title, isbn, category, price, publisher, publicationYear, pages,
      language, description, userId } = req.body;

    // Validate required fields
    if (!title || !category || !price) {
      return res.status(400).send({
        message: "Send all required fields",
      });
    }

    // Update book details in database
    const _book = await Book.findByIdAndUpdate(
      id,
      {
        title, isbn, category, price, publisher,
        publicationYear, pages, language, description
      }
    );

    // Update cover image if provided
    if (req.body.coverImage && _book) {
      const buffer = Buffer.from(req.body.coverImage, "base64");
      fs.writeFileSync(`uploads/${_book._id}.jpg`, buffer);
    }

    // Send success response
    return res.status(201).json({
      success: true,
      _book
    });

  } catch (error: any) {
    // Handle unexpected errors
    console.log(error.message);
    res.status(500).send({
      message: error
    });
  }
});


// Route for Delete a book
// Route to delete a book by ID
router.delete("/:id", async (request, response) => {
  try {
    // Get book ID from URL params
    const { id } = request.params;

    // Find and delete the book
    const result = await Book.findByIdAndDelete(id);

    // Handle case when book does not exist
    if (!result) {
      return response.status(404).json({
        message: "Book not found",
      });
    }

    // Send success response
    return response.status(200).send({
      message: "Book deleted successfully",
    });

  } catch (error: any) {
    // Handle unexpected errors
    console.log(error.message);
    response.status(500).send({ message: error.message });
  }
});


router.post('/purchase', authHandler, async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extract book and user IDs from request body
    const { bookId, userId } = req.body;

    // Validate required fields
    if (!bookId) {
      res.status(400).json({
        message: "Required fields not found"
      });
    }

    // Prepare purchase data
    const newPurchase = { book: bookId, buyer: userId };

    // Save purchase to database
    const purchase = await Purchases.create(newPurchase);

    // Send successful response
    res.status(200).json({
      success: true,
      purchase
    });

  } catch (error: any) {
    // Log error message for debugging
    console.log(error.message);

    // Send internal server error response
    res.status(500).send({ message: error.message });
  }
});

router.post('/purchase-delete', authHandler, async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extract purchase ID and user ID from request body
    const { id, userId } = req.body;

    // Validate required fields
    if (!id) {
      res.status(400).json({
        message: "Required fields not found"
      });
    }

    // Find purchase by ID
    const purchase = await Purchases.findById(id);

    // Check if purchase exists
    if (!purchase) {
      return res.status(400).json({
        message: "License not found for this purchase"
      });
    }

    // Verify purchase belongs to the user
    if (purchase.buyer != userId) {
      return res.status(400).json({
        message: "License not found for this purchase"
      });
    }

    // Delete purchase record
    await Purchases.findByIdAndDelete(id);

    // Send successful response
    res.status(200).json({
      success: true,
    });

  } catch (error: any) {
    // Log error message for debugging
    console.log(error.message);

    // Send internal server error response
    res.status(500).send({ message: error.message });
  }
});

export default router;
