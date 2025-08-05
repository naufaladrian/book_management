import { prismaClient } from "../application/database.js";
import {
  createBookValidation,
  updateBookValidation,
  updateBookByIdValidation,
  deleteBookByIdValidation,
  getAllBooksValidation,
  getBookByIdValidation,
} from "../validation/book-validation.js";
import { validate } from "../validation/validation.js";
import { ResponseError } from "../error/response-error.js";

const createBook = async (request) => {
  const book = validate(createBookValidation, request);

  // Check if category exists
  const existingCategory = await prismaClient.category.findUnique({
    where: { id: book.categoryId },
  });

  if (!existingCategory) {
    throw new ResponseError(400, "Category not found");
  }

  return prismaClient.book.create({
    data: book,
    select: {
      id: true,
      title: true,
      author: true,
      publicationDate: true,
      publisher: true,
      pages: true,
      categoryId: true,
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};

const updateBook = async (id, request) => {
  const validatedId = validate(updateBookByIdValidation, { id });
  const book = validate(updateBookValidation, request);

  // Check if book exists
  const existingBook = await prismaClient.book.findUnique({
    where: { id: validatedId.id },
  });

  if (!existingBook) {
    throw new ResponseError(404, "Book not found");
  }

  // Check if category exists
  const existingCategory = await prismaClient.category.findUnique({
    where: { id: book.categoryId },
  });

  if (!existingCategory) {
    throw new ResponseError(400, "Category not found");
  }

  return prismaClient.book.update({
    where: { id: validatedId.id },
    data: book,
    select: {
      id: true,
      title: true,
      author: true,
      publicationDate: true,
      publisher: true,
      pages: true,
      categoryId: true,
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};

const deleteBook = async (id) => {
  const validatedId = validate(deleteBookByIdValidation, { id });

  // Check if book exists
  const existingBook = await prismaClient.book.findUnique({
    where: { id: validatedId.id },
  });

  if (!existingBook) {
    throw new ResponseError(404, "Book not found");
  }

  await prismaClient.book.delete({
    where: { id: validatedId.id },
  });

  return { message: "Book deleted successfully" };
};

const getAllBooks = async (request) => {
  const query = validate(getAllBooksValidation, request);

  // Build where clause for filtering
  const where = {};

  // Filter by category
  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }

  // Filter by search (title, author, or publisher)
  if (query.search) {
    where.OR = [
      {
        title: {
          contains: query.search,
        },
      },
      {
        author: {
          contains: query.search,
        },
      },
      {
        publisher: {
          contains: query.search,
        },
      },
    ];
  }

  // Filter by publication date range
  if (query.publishedFrom || query.publishedTo) {
    where.publicationDate = {};
    if (query.publishedFrom) {
      where.publicationDate.gte = query.publishedFrom;
    }
    if (query.publishedTo) {
      where.publicationDate.lte = query.publishedTo;
    }
  }

  // Calculate pagination
  const skip = (query.page - 1) * query.size;
  const take = query.size;

  // Get total count for pagination metadata
  const totalItems = await prismaClient.book.count({
    where,
  });

  // Get books with pagination and filtering
  const books = await prismaClient.book.findMany({
    where,
    select: {
      id: true,
      title: true,
      author: true,
      publicationDate: true,
      publisher: true,
      pages: true,
      categoryId: true,
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      id: "desc", // Most recent books first
    },
    skip,
    take,
  });

  // Calculate pagination metadata
  const totalPages = Math.ceil(totalItems / query.size);
  const hasNext = query.page < totalPages;
  const hasPrevious = query.page > 1;

  return {
    data: books,
    paging: {
      page: query.page,
      size: query.size,
      totalItems,
      totalPages,
      hasNext,
      hasPrevious,
    },
  };
};

const getBookById = async (id) => {
  const validatedId = validate(getBookByIdValidation, { id });

  const book = await prismaClient.book.findUnique({
    where: { id: validatedId.id },
    select: {
      id: true,
      title: true,
      author: true,
      publicationDate: true,
      publisher: true,
      pages: true,
      categoryId: true,
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!book) {
    throw new ResponseError(404, "Book not found");
  }

  return book;
};

export default {
  createBook,
  updateBook,
  deleteBook,
  getAllBooks,
  getBookById,
};
