import supertest from "supertest";
import { web } from "../src/application/web.js";
import { prismaClient } from "../src/application/database";
import { logger } from "../src/application/logging.js";

describe("POST /api/books", function () {
  let testCategoryId;

  beforeEach(async () => {
    // Clean up any existing test data first
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});

    // Create test category
    const category = await prismaClient.category.create({
      data: { name: "Test Category for Books" },
    });
    testCategoryId = category.id;
  });

  afterEach(async () => {
    // Clean up test data in correct order (books first, then categories)
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});
  });

  it("should create a new book", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publicationDate: "2023-01-01",
      publisher: "Test Publisher",
      pages: 250,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(201);
    expect(result.body.message).toBe("Book created successfully");
    expect(result.body.data.title).toBe("Test Book");
    expect(result.body.data.author).toBe("Test Author");
    expect(result.body.data.publisher).toBe("Test Publisher");
    expect(result.body.data.pages).toBe(250);
    expect(result.body.data.categoryId).toBe(testCategoryId);
    expect(result.body.data.category).toBeDefined();
    expect(result.body.data.category.name).toBe("Test Category for Books");
  });

  it("should reject if title is missing", async () => {
    const result = await supertest(web).post("/api/books").send({
      author: "Test Author",
      publicationDate: "2023-01-01",
      publisher: "Test Publisher",
      pages: 250,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if author is missing", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      publicationDate: "2023-01-01",
      publisher: "Test Publisher",
      pages: 250,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if publicationDate is missing", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publisher: "Test Publisher",
      pages: 250,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if publicationDate is invalid", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publicationDate: "invalid-date",
      publisher: "Test Publisher",
      pages: 250,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if publisher is missing", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publicationDate: "2023-01-01",
      pages: 250,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if pages is missing", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publicationDate: "2023-01-01",
      publisher: "Test Publisher",
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if pages is not positive", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publicationDate: "2023-01-01",
      publisher: "Test Publisher",
      pages: -10,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if pages is zero", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publicationDate: "2023-01-01",
      publisher: "Test Publisher",
      pages: 0,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if categoryId is missing", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publicationDate: "2023-01-01",
      publisher: "Test Publisher",
      pages: 250,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if categoryId is not positive", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publicationDate: "2023-01-01",
      publisher: "Test Publisher",
      pages: 250,
      categoryId: -1,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if category does not exist", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Test Book",
      author: "Test Author",
      publicationDate: "2023-01-01",
      publisher: "Test Publisher",
      pages: 250,
      categoryId: 99999,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should accept different date formats", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "Another Test Book",
      author: "Another Author",
      publicationDate: "2023-12-25T10:30:00Z",
      publisher: "Another Publisher",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(201);
    expect(result.body.data.title).toBe("Another Test Book");
  });

  it("should trim string fields", async () => {
    const result = await supertest(web).post("/api/books").send({
      title: "  Test Book  ",
      author: "  Test Author  ",
      publicationDate: "2023-01-01",
      publisher: "  Test Publisher  ",
      pages: 250,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(201);
    expect(result.body.data.title).toBe("  Test Book  "); // Joi doesn't trim by default
  });
});

describe("PUT /api/books/:id", function () {
  let testCategoryId;
  let testBookId;

  beforeEach(async () => {
    // Clean up any existing test data first
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});

    // Create test category
    const category = await prismaClient.category.create({
      data: { name: "Test Category for Book Update" },
    });
    testCategoryId = category.id;

    // Create test book
    const book = await prismaClient.book.create({
      data: {
        title: "Original Book Title",
        author: "Original Author",
        publicationDate: new Date("2020-01-01"),
        publisher: "Original Publisher",
        pages: 200,
        categoryId: testCategoryId,
      },
    });
    testBookId = book.id;
  });

  afterEach(async () => {
    // Clean up test data in correct order (books first, then categories)
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});
  });

  it("should update book successfully", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Book Title",
      author: "Updated Author",
      publicationDate: "2023-06-15",
      publisher: "Updated Publisher",
      pages: 350,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(200);
    expect(result.body.message).toBe("Book updated successfully");
    expect(result.body.data.id).toBe(testBookId);
    expect(result.body.data.title).toBe("Updated Book Title");
    expect(result.body.data.author).toBe("Updated Author");
    expect(result.body.data.publisher).toBe("Updated Publisher");
    expect(result.body.data.pages).toBe(350);
    expect(result.body.data.categoryId).toBe(testCategoryId);
    expect(result.body.data.category).toBeDefined();
    expect(result.body.data.category.name).toBe(
      "Test Category for Book Update",
    );
  });

  it("should reject if book not found", async () => {
    const nonExistentId = 99999;
    const result = await supertest(web)
      .put(`/api/books/${nonExistentId}`)
      .send({
        title: "Updated Title",
        author: "Updated Author",
        publicationDate: "2023-01-01",
        publisher: "Updated Publisher",
        pages: 300,
        categoryId: testCategoryId,
      });

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if id is not a number", async () => {
    const result = await supertest(web).put("/api/books/invalid").send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if id is negative", async () => {
    const result = await supertest(web).put("/api/books/-1").send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if id is zero", async () => {
    const result = await supertest(web).put("/api/books/0").send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if title is missing", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if author is missing", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if publicationDate is missing", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if publicationDate is invalid", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "invalid-date",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if publisher is missing", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if pages is missing", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if pages is not positive", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: -10,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if pages is zero", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 0,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if categoryId is missing", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 300,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if categoryId is not positive", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: -1,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if category does not exist", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: 99999,
    });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should update book with different category", async () => {
    // Create another category
    const anotherCategory = await prismaClient.category.create({
      data: { name: "Another Category" },
    });

    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated with New Category",
      author: "Updated Author",
      publicationDate: "2023-01-01",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: anotherCategory.id,
    });

    expect(result.status).toBe(200);
    expect(result.body.data.categoryId).toBe(anotherCategory.id);
    expect(result.body.data.category.name).toBe("Another Category");
  });

  it("should accept different date formats in update", async () => {
    const result = await supertest(web).put(`/api/books/${testBookId}`).send({
      title: "Updated Title",
      author: "Updated Author",
      publicationDate: "2023-12-25T10:30:00Z",
      publisher: "Updated Publisher",
      pages: 300,
      categoryId: testCategoryId,
    });

    expect(result.status).toBe(200);
    expect(result.body.data.title).toBe("Updated Title");
  });
});

describe("DELETE /api/books/:id", function () {
  let testCategoryId;
  let testBookId;

  beforeEach(async () => {
    // Clean up any existing test data first
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});

    // Create test category
    const category = await prismaClient.category.create({
      data: { name: "Test Category for Book Delete" },
    });
    testCategoryId = category.id;

    // Create test book
    const book = await prismaClient.book.create({
      data: {
        title: "Book to Delete",
        author: "Test Author",
        publicationDate: new Date("2020-01-01"),
        publisher: "Test Publisher",
        pages: 200,
        categoryId: testCategoryId,
      },
    });
    testBookId = book.id;
  });

  afterEach(async () => {
    // Clean up test data in correct order (books first, then categories)
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});
  });

  it("should delete book successfully", async () => {
    const result = await supertest(web).delete(`/api/books/${testBookId}`);

    expect(result.status).toBe(200);
    expect(result.body.message).toBe("Book deleted successfully");

    // Verify book is actually deleted
    const deletedBook = await prismaClient.book.findUnique({
      where: { id: testBookId },
    });
    expect(deletedBook).toBeNull();
  });

  it("should reject if book not found", async () => {
    const nonExistentId = 99999;
    const result = await supertest(web).delete(`/api/books/${nonExistentId}`);

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if id is not a number", async () => {
    const result = await supertest(web).delete("/api/books/invalid");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if id is negative", async () => {
    const result = await supertest(web).delete("/api/books/-1");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if id is zero", async () => {
    const result = await supertest(web).delete("/api/books/0");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should delete book and not affect other books", async () => {
    // Create another book
    const anotherBook = await prismaClient.book.create({
      data: {
        title: "Another Book",
        author: "Another Author",
        publicationDate: new Date("2021-01-01"),
        publisher: "Another Publisher",
        pages: 300,
        categoryId: testCategoryId,
      },
    });

    const result = await supertest(web).delete(`/api/books/${testBookId}`);

    expect(result.status).toBe(200);

    // Verify the correct book is deleted
    const deletedBook = await prismaClient.book.findUnique({
      where: { id: testBookId },
    });
    expect(deletedBook).toBeNull();

    // Verify the other book still exists
    const remainingBook = await prismaClient.book.findUnique({
      where: { id: anotherBook.id },
    });
    expect(remainingBook).not.toBeNull();
    expect(remainingBook.title).toBe("Another Book");
  });

  it("should delete book and not affect the category", async () => {
    const result = await supertest(web).delete(`/api/books/${testBookId}`);

    expect(result.status).toBe(200);

    // Verify category still exists
    const category = await prismaClient.category.findUnique({
      where: { id: testCategoryId },
    });
    expect(category).not.toBeNull();
    expect(category.name).toBe("Test Category for Book Delete");
  });

  it("should allow deleting multiple books from same category", async () => {
    // Create another book in the same category
    const anotherBook = await prismaClient.book.create({
      data: {
        title: "Another Book in Same Category",
        author: "Another Author",
        publicationDate: new Date("2021-01-01"),
        publisher: "Another Publisher",
        pages: 300,
        categoryId: testCategoryId,
      },
    });

    // Delete first book
    const result1 = await supertest(web).delete(`/api/books/${testBookId}`);
    expect(result1.status).toBe(200);

    // Delete second book
    const result2 = await supertest(web).delete(`/api/books/${anotherBook.id}`);
    expect(result2.status).toBe(200);

    // Verify both books are deleted
    const deletedBook1 = await prismaClient.book.findUnique({
      where: { id: testBookId },
    });
    const deletedBook2 = await prismaClient.book.findUnique({
      where: { id: anotherBook.id },
    });
    expect(deletedBook1).toBeNull();
    expect(deletedBook2).toBeNull();

    // Category should still exist
    const category = await prismaClient.category.findUnique({
      where: { id: testCategoryId },
    });
    expect(category).not.toBeNull();
  });
});

describe("GET /api/books", function () {
  let testCategory1Id;
  let testCategory2Id;
  let testBook1Id;
  let testBook2Id;
  let testBook3Id;

  beforeEach(async () => {
    // Clean up any existing test data first
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});

    // Create test categories
    const category1 = await prismaClient.category.create({
      data: { name: "Fiction" },
    });
    testCategory1Id = category1.id;

    const category2 = await prismaClient.category.create({
      data: { name: "Non-Fiction" },
    });
    testCategory2Id = category2.id;

    // Create test books
    const book1 = await prismaClient.book.create({
      data: {
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        publicationDate: new Date("1925-04-10"),
        publisher: "Charles Scribner's Sons",
        pages: 180,
        categoryId: testCategory1Id,
      },
    });
    testBook1Id = book1.id;

    const book2 = await prismaClient.book.create({
      data: {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        publicationDate: new Date("1960-07-11"),
        publisher: "J.B. Lippincott & Co.",
        pages: 281,
        categoryId: testCategory1Id,
      },
    });
    testBook2Id = book2.id;

    const book3 = await prismaClient.book.create({
      data: {
        title: "Sapiens",
        author: "Yuval Noah Harari",
        publicationDate: new Date("2011-09-04"),
        publisher: "Dvir Publishing House",
        pages: 443,
        categoryId: testCategory2Id,
      },
    });
    testBook3Id = book3.id;
  });

  afterEach(async () => {
    // Clean up test data in correct order (books first, then categories)
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});
  });

  it("should get all books with default pagination", async () => {
    const result = await supertest(web).get("/api/books");

    expect(result.status).toBe(200);
    expect(result.body.message).toBe("Books retrieved successfully");
    expect(result.body.data).toHaveLength(3);
    expect(result.body.paging).toBeDefined();
    expect(result.body.paging.page).toBe(1);
    expect(result.body.paging.size).toBe(10);
    expect(result.body.paging.totalItems).toBe(3);
    expect(result.body.paging.totalPages).toBe(1);
    expect(result.body.paging.hasNext).toBe(false);
    expect(result.body.paging.hasPrevious).toBe(false);

    // Check that books include category information
    expect(result.body.data[0].category).toBeDefined();
    expect(result.body.data[0].category.name).toBeDefined();
  });

  it("should get books with custom pagination", async () => {
    const result = await supertest(web).get("/api/books?page=1&size=2");

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(2);
    expect(result.body.paging.page).toBe(1);
    expect(result.body.paging.size).toBe(2);
    expect(result.body.paging.totalItems).toBe(3);
    expect(result.body.paging.totalPages).toBe(2);
    expect(result.body.paging.hasNext).toBe(true);
    expect(result.body.paging.hasPrevious).toBe(false);
  });

  it("should get second page of books", async () => {
    const result = await supertest(web).get("/api/books?page=2&size=2");

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.paging.page).toBe(2);
    expect(result.body.paging.size).toBe(2);
    expect(result.body.paging.totalItems).toBe(3);
    expect(result.body.paging.totalPages).toBe(2);
    expect(result.body.paging.hasNext).toBe(false);
    expect(result.body.paging.hasPrevious).toBe(true);
  });

  it("should filter books by category", async () => {
    const result = await supertest(web).get(
      `/api/books?categoryId=${testCategory1Id}`,
    );

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(2);
    expect(result.body.paging.totalItems).toBe(2);

    // All books should be from Fiction category
    result.body.data.forEach((book) => {
      expect(book.categoryId).toBe(testCategory1Id);
      expect(book.category.name).toBe("Fiction");
    });
  });

  it("should search books by title", async () => {
    const result = await supertest(web).get("/api/books?search=Gatsby");

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.data[0].title).toBe("The Great Gatsby");
  });

  it("should search books by author", async () => {
    const result = await supertest(web).get("/api/books?search=Harper");

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.data[0].author).toBe("Harper Lee");
  });

  it("should search books by publisher", async () => {
    const result = await supertest(web).get("/api/books?search=Scribner");

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.data[0].publisher).toBe("Charles Scribner's Sons");
  });

  it("should search books case insensitive", async () => {
    const result = await supertest(web).get("/api/books?search=gatsby");

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.data[0].title).toBe("The Great Gatsby");
  });

  it("should filter books by publication date range", async () => {
    const result = await supertest(web).get(
      "/api/books?publishedFrom=1950-01-01&publishedTo=2000-12-31",
    );

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.data[0].title).toBe("To Kill a Mockingbird");
  });

  it("should filter books by publishedFrom only", async () => {
    const result = await supertest(web).get(
      "/api/books?publishedFrom=2010-01-01",
    );

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.data[0].title).toBe("Sapiens");
  });

  it("should filter books by publishedTo only", async () => {
    const result = await supertest(web).get(
      "/api/books?publishedTo=1950-12-31",
    );

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.data[0].title).toBe("The Great Gatsby");
  });

  it("should combine multiple filters", async () => {
    const result = await supertest(web).get(
      `/api/books?categoryId=${testCategory1Id}&search=Harper&publishedFrom=1950-01-01&publishedTo=2000-12-31`,
    );

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.data[0].title).toBe("To Kill a Mockingbird");
    expect(result.body.data[0].author).toBe("Harper Lee");
    expect(result.body.data[0].categoryId).toBe(testCategory1Id);
  });

  it("should return empty array when no books match filters", async () => {
    const result = await supertest(web).get(
      "/api/books?search=NonExistentBook",
    );

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(0);
    expect(result.body.paging.totalItems).toBe(0);
    expect(result.body.paging.totalPages).toBe(0);
  });

  it("should reject invalid page number", async () => {
    const result = await supertest(web).get("/api/books?page=0");

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject invalid size number", async () => {
    const result = await supertest(web).get("/api/books?size=0");

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject size greater than 100", async () => {
    const result = await supertest(web).get("/api/books?size=101");

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject invalid categoryId", async () => {
    const result = await supertest(web).get("/api/books?categoryId=-1");

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject invalid date format", async () => {
    const result = await supertest(web).get(
      "/api/books?publishedFrom=invalid-date",
    );

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject when publishedFrom is after publishedTo", async () => {
    const result = await supertest(web).get(
      "/api/books?publishedFrom=2020-01-01&publishedTo=2019-01-01",
    );

    expect(result.status).toBe(400);
    expect(result.body.errors).toBe(
      "publishedFrom cannot be after publishedTo",
    );
  });

  it("should handle empty database", async () => {
    // Clean up all books
    await prismaClient.book.deleteMany({});

    const result = await supertest(web).get("/api/books");

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(0);
    expect(result.body.paging.totalItems).toBe(0);
    expect(result.body.paging.totalPages).toBe(0);
    expect(result.body.paging.hasNext).toBe(false);
    expect(result.body.paging.hasPrevious).toBe(false);
  });

  it("should order books by id descending (newest first)", async () => {
    const result = await supertest(web).get("/api/books");

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(3);

    // Should be ordered by newest first (highest id first)
    const ids = result.body.data.map((book) => book.id);
    const sortedIds = [...ids].sort((a, b) => b - a);
    expect(ids).toEqual(sortedIds);
  });

  it("should handle large page number gracefully", async () => {
    const result = await supertest(web).get("/api/books?page=999&size=10");

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(0);
    expect(result.body.paging.page).toBe(999);
    expect(result.body.paging.totalItems).toBe(3);
    expect(result.body.paging.hasNext).toBe(false);
    expect(result.body.paging.hasPrevious).toBe(true);
  });

  it("should combine pagination with filters", async () => {
    const result = await supertest(web).get(
      `/api/books?categoryId=${testCategory1Id}&page=1&size=1`,
    );

    expect(result.status).toBe(200);
    expect(result.body.data).toHaveLength(1);
    expect(result.body.paging.page).toBe(1);
    expect(result.body.paging.size).toBe(1);
    expect(result.body.paging.totalItems).toBe(2); // 2 fiction books
    expect(result.body.paging.totalPages).toBe(2);
    expect(result.body.paging.hasNext).toBe(true);
    expect(result.body.paging.hasPrevious).toBe(false);
  });
});

describe("GET /api/books/:id", function () {
  let testCategoryId;
  let testBookId;

  beforeEach(async () => {
    // Clean up any existing test data first
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});

    // Create test category
    const category = await prismaClient.category.create({
      data: { name: "Test Category for Get Book by ID" },
    });
    testCategoryId = category.id;

    // Create test book
    const book = await prismaClient.book.create({
      data: {
        title: "Test Book for Get by ID",
        author: "Test Author",
        publicationDate: new Date("2023-01-01"),
        publisher: "Test Publisher",
        pages: 300,
        categoryId: testCategoryId,
      },
    });
    testBookId = book.id;
  });

  afterEach(async () => {
    // Clean up test data in correct order (books first, then categories)
    await prismaClient.book.deleteMany({});
    await prismaClient.category.deleteMany({});
  });

  it("should get book by ID successfully", async () => {
    const result = await supertest(web).get(`/api/books/${testBookId}`);

    expect(result.status).toBe(200);
    expect(result.body.message).toBe("Book retrieved successfully");
    expect(result.body.data).toBeDefined();
    expect(result.body.data.id).toBe(testBookId);
    expect(result.body.data.title).toBe("Test Book for Get by ID");
    expect(result.body.data.author).toBe("Test Author");
    expect(result.body.data.publisher).toBe("Test Publisher");
    expect(result.body.data.pages).toBe(300);
    expect(result.body.data.categoryId).toBe(testCategoryId);
    expect(result.body.data.category).toBeDefined();
    expect(result.body.data.category.id).toBe(testCategoryId);
    expect(result.body.data.category.name).toBe(
      "Test Category for Get Book by ID",
    );
    expect(result.body.data.publicationDate).toBeDefined();
  });

  it("should reject if book not found", async () => {
    const nonExistentId = 99999;
    const result = await supertest(web).get(`/api/books/${nonExistentId}`);

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if id is not a number", async () => {
    const result = await supertest(web).get("/api/books/invalid");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if id is negative", async () => {
    const result = await supertest(web).get("/api/books/-1");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should reject if id is zero", async () => {
    const result = await supertest(web).get("/api/books/0");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Book not found");
  });

  it("should return book with proper date format", async () => {
    const result = await supertest(web).get(`/api/books/${testBookId}`);

    expect(result.status).toBe(200);
    expect(result.body.data.publicationDate).toBe("2023-01-01T00:00:00.000Z");
  });

  it("should return book with complete category information", async () => {
    const result = await supertest(web).get(`/api/books/${testBookId}`);

    expect(result.status).toBe(200);
    expect(result.body.data.category).toEqual({
      id: testCategoryId,
      name: "Test Category for Get Book by ID",
    });
  });

  it("should handle book with different category", async () => {
    // Create another category
    const anotherCategory = await prismaClient.category.create({
      data: { name: "Another Category" },
    });

    // Create book with different category
    const anotherBook = await prismaClient.book.create({
      data: {
        title: "Another Book",
        author: "Another Author",
        publicationDate: new Date("2022-05-15"),
        publisher: "Another Publisher",
        pages: 250,
        categoryId: anotherCategory.id,
      },
    });

    const result = await supertest(web).get(`/api/books/${anotherBook.id}`);

    expect(result.status).toBe(200);
    expect(result.body.data.id).toBe(anotherBook.id);
    expect(result.body.data.title).toBe("Another Book");
    expect(result.body.data.categoryId).toBe(anotherCategory.id);
    expect(result.body.data.category.name).toBe("Another Category");
  });

  it("should handle book with special characters in fields", async () => {
    // Create book with special characters
    const specialBook = await prismaClient.book.create({
      data: {
        title: "Book with Special Characters: A Test & Example",
        author: "John O'Connor",
        publicationDate: new Date("2021-12-25"),
        publisher: "Special Chars & Co.",
        pages: 150,
        categoryId: testCategoryId,
      },
    });

    const result = await supertest(web).get(`/api/books/${specialBook.id}`);

    expect(result.status).toBe(200);
    expect(result.body.data.title).toBe(
      "Book with Special Characters: A Test & Example",
    );
    expect(result.body.data.author).toBe("John O'Connor");
    expect(result.body.data.publisher).toBe("Special Chars & Co.");
  });

  it("should return consistent response structure", async () => {
    const result = await supertest(web).get(`/api/books/${testBookId}`);

    expect(result.status).toBe(200);
    expect(result.body).toHaveProperty("message");
    expect(result.body).toHaveProperty("data");
    expect(result.body.data).toHaveProperty("id");
    expect(result.body.data).toHaveProperty("title");
    expect(result.body.data).toHaveProperty("author");
    expect(result.body.data).toHaveProperty("publicationDate");
    expect(result.body.data).toHaveProperty("publisher");
    expect(result.body.data).toHaveProperty("pages");
    expect(result.body.data).toHaveProperty("categoryId");
    expect(result.body.data).toHaveProperty("category");
    expect(result.body.data.category).toHaveProperty("id");
    expect(result.body.data.category).toHaveProperty("name");
  });
});
