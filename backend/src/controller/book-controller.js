import bookService from "../service/book-service.js";

const createBook = async (req, res, next) => {
  try {
    const result = await bookService.createBook(req.body);
    res.status(201).json({
      message: "Book created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateBook = async (req, res, next) => {
  try {
    const bookId = parseInt(req.params.id);

    // Check if ID is valid positive number
    if (isNaN(bookId) || bookId <= 0) {
      return res.status(404).json({
        errors: "Book not found",
      });
    }

    const result = await bookService.updateBook(bookId, req.body);
    res.status(200).json({
      message: "Book updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteBook = async (req, res, next) => {
  try {
    const bookId = parseInt(req.params.id);

    // Check if ID is valid positive number
    if (isNaN(bookId) || bookId <= 0) {
      return res.status(404).json({
        errors: "Book not found",
      });
    }

    const result = await bookService.deleteBook(bookId);
    res.status(200).json({
      message: "Book deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getAllBooks = async (req, res, next) => {
  try {
    const query = {
      page: req.query.page ? parseInt(req.query.page) : undefined,
      size: req.query.size ? parseInt(req.query.size) : undefined,
      categoryId: req.query.categoryId
        ? parseInt(req.query.categoryId)
        : undefined,
      search: req.query.search,
      publishedFrom: req.query.publishedFrom
        ? new Date(req.query.publishedFrom)
        : undefined,
      publishedTo: req.query.publishedTo
        ? new Date(req.query.publishedTo)
        : undefined,
    };

    const result = await bookService.getAllBooks(query);
    res.status(200).json({
      message: "Books retrieved successfully",
      data: result.data,
      paging: result.paging,
    });
  } catch (error) {
    next(error);
  }
};

const getBookById = async (req, res, next) => {
  try {
    const bookId = parseInt(req.params.id);

    // Check if ID is valid positive number
    if (isNaN(bookId) || bookId <= 0) {
      return res.status(404).json({
        errors: "Book not found",
      });
    }

    const result = await bookService.getBookById(bookId);
    res.status(200).json({
      message: "Book retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createBook,
  updateBook,
  deleteBook,
  getAllBooks,
  getBookById,
};
