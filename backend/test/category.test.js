import supertest from "supertest";
import { web } from "../src/application/web.js";
import { prismaClient } from "../src/application/database";
import { logger } from "../src/application/logging.js";

describe("POST /api/categories", function () {
  afterEach(async () => {
    await prismaClient.category.deleteMany({
      where: {
        name: "New Category",
      },
    });
  });

  it("should create a new category", async () => {
    const result = await supertest(web).post("/api/categories").send({
      name: "New Category",
    });
    expect(result.status).toBe(201);
    expect(result.body.data.name).toBe("New Category");
  });

  it("should reject if request invalid", async () => {
    const result = await supertest(web).post("/api/categories").send({
      name: "",
    });

    logger.info(result.body);

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if name is already exist", async () => {
    let result = await supertest(web).post("/api/categories").send({
      name: "New Category",
    });
    expect(result.status).toBe(201);
    expect(result.body.data.name).toBe("New Category");

    result = await supertest(web).post("/api/categories").send({
      name: "New Category",
    });
    logger.info(result.body);

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });
});

describe("GET /api/categories", function () {
  beforeEach(async () => {
    // Create test data
    await prismaClient.category.createMany({
      data: [
        { name: "Category 1" },
        { name: "Category 2" },
        { name: "Category 3" },
        { name: "Category 4" },
        { name: "Category 5" },
      ],
    });
  });

  afterEach(async () => {
    // Clean up test data
    await prismaClient.category.deleteMany({
      where: {
        name: {
          in: [
            "Category 1",
            "Category 2",
            "Category 3",
            "Category 4",
            "Category 5",
          ],
        },
      },
    });
  });

  it("should get all categories with default pagination", async () => {
    const result = await supertest(web).get("/api/categories");

    expect(result.status).toBe(200);
    expect(result.body.message).toBe("Categories retrieved successfully");
    expect(result.body.data).toBeDefined();
    expect(Array.isArray(result.body.data)).toBe(true);
    expect(result.body.paging).toBeDefined();
    expect(result.body.paging.page).toBe(1);
    expect(result.body.paging.size).toBe(10);
    expect(result.body.paging.total_item).toBeGreaterThanOrEqual(5);
  });

  it("should get categories with custom pagination", async () => {
    const result = await supertest(web).get("/api/categories?page=1&size=3");

    expect(result.status).toBe(200);
    expect(result.body.data.length).toBe(3);
    expect(result.body.paging.page).toBe(1);
    expect(result.body.paging.size).toBe(3);
    expect(result.body.paging.total_item).toBeGreaterThanOrEqual(5);
  });

  it("should get second page of categories", async () => {
    const result = await supertest(web).get("/api/categories?page=2&size=3");

    expect(result.status).toBe(200);
    expect(result.body.paging.page).toBe(2);
    expect(result.body.paging.size).toBe(3);
  });

  it("should return empty data for page beyond available data", async () => {
    const result = await supertest(web).get("/api/categories?page=999&size=10");

    expect(result.status).toBe(200);
    expect(result.body.data.length).toBe(0);
    expect(result.body.paging.page).toBe(999);
  });

  it("should reject invalid pagination parameters", async () => {
    const result = await supertest(web).get("/api/categories?page=-1&size=0");

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });
});

describe("PUT /api/categories/:id", function () {
  let testCategoryId;

  beforeEach(async () => {
    // Create test category
    const category = await prismaClient.category.create({
      data: { name: "Test Category" },
    });
    testCategoryId = category.id;
  });

  afterEach(async () => {
    // Clean up test data
    await prismaClient.category.deleteMany({
      where: {
        name: {
          in: ["Test Category", "Updated Category", "Another Category"],
        },
      },
    });
  });

  it("should update category successfully", async () => {
    const result = await supertest(web)
      .put(`/api/categories/${testCategoryId}`)
      .send({
        name: "Updated Category",
      });

    expect(result.status).toBe(200);
    expect(result.body.message).toBe("Category updated successfully");
    expect(result.body.data.id).toBe(testCategoryId);
    expect(result.body.data.name).toBe("Updated Category");
  });

  it("should reject if category not found", async () => {
    const nonExistentId = 99999;
    const result = await supertest(web)
      .put(`/api/categories/${nonExistentId}`)
      .send({
        name: "Updated Category",
      });

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should reject if request invalid", async () => {
    const result = await supertest(web)
      .put(`/api/categories/${testCategoryId}`)
      .send({
        name: "",
      });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBeDefined();
  });

  it("should reject if name already exists in another category", async () => {
    // Create another category
    await prismaClient.category.create({
      data: { name: "Another Category" },
    });

    const result = await supertest(web)
      .put(`/api/categories/${testCategoryId}`)
      .send({
        name: "Another Category",
      });

    expect(result.status).toBe(400);
    expect(result.body.errors).toBe("Category name already exists");
  });

  it("should allow updating with same name", async () => {
    const result = await supertest(web)
      .put(`/api/categories/${testCategoryId}`)
      .send({
        name: "Test Category",
      });

    expect(result.status).toBe(200);
    expect(result.body.data.name).toBe("Test Category");
  });

  it("should reject if id is not a number", async () => {
    const result = await supertest(web).put("/api/categories/invalid").send({
      name: "Updated Category",
    });

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });
});

describe("GET /api/categories/:id", function () {
  let testCategoryId;

  beforeEach(async () => {
    // Create test category
    const category = await prismaClient.category.create({
      data: { name: "Test Category for Get" },
    });
    testCategoryId = category.id;
  });

  afterEach(async () => {
    // Clean up test data
    await prismaClient.category.deleteMany({
      where: {
        name: "Test Category for Get",
      },
    });
  });

  it("should get category by id successfully", async () => {
    const result = await supertest(web).get(
      `/api/categories/${testCategoryId}`,
    );

    expect(result.status).toBe(200);
    expect(result.body.message).toBe("Category retrieved successfully");
    expect(result.body.data).toBeDefined();
    expect(result.body.data.id).toBe(testCategoryId);
    expect(result.body.data.name).toBe("Test Category for Get");
  });

  it("should reject if category not found", async () => {
    const nonExistentId = 99999;
    const result = await supertest(web).get(`/api/categories/${nonExistentId}`);

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should reject if id is not a number", async () => {
    const result = await supertest(web).get("/api/categories/invalid");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should reject if id is negative", async () => {
    const result = await supertest(web).get("/api/categories/-1");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should reject if id is zero", async () => {
    const result = await supertest(web).get("/api/categories/0");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });
});

describe("DELETE /api/categories/:id", function () {
  let testCategoryId;

  beforeEach(async () => {
    // Create test category
    const category = await prismaClient.category.create({
      data: { name: "Test Category for Delete" },
    });
    testCategoryId = category.id;
  });

  afterEach(async () => {
    // Clean up test data
    await prismaClient.category.deleteMany({
      where: {
        name: {
          in: ["Test Category for Delete", "Category with Books"],
        },
      },
    });
  });

  it("should delete category successfully", async () => {
    const result = await supertest(web).delete(
      `/api/categories/${testCategoryId}`,
    );

    expect(result.status).toBe(200);
    expect(result.body.message).toBe("Category deleted successfully");
    expect(result.body.data).toBeDefined();
    expect(result.body.data.id).toBe(testCategoryId);
    expect(result.body.data.name).toBe("Test Category for Delete");

    // Verify category is actually deleted
    const deletedCategory = await prismaClient.category.findUnique({
      where: { id: testCategoryId },
    });
    expect(deletedCategory).toBeNull();
  });

  it("should reject if category not found", async () => {
    const nonExistentId = 99999;
    const result = await supertest(web).delete(
      `/api/categories/${nonExistentId}`,
    );

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should reject if id is not a number", async () => {
    const result = await supertest(web).delete("/api/categories/invalid");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should reject if id is negative", async () => {
    const result = await supertest(web).delete("/api/categories/-1");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should reject if id is zero", async () => {
    const result = await supertest(web).delete("/api/categories/0");

    expect(result.status).toBe(404);
    expect(result.body.errors).toBe("Category not found");
  });

  it("should reject if category has associated books", async () => {
    // Create a category with books
    const categoryWithBooks = await prismaClient.category.create({
      data: { name: "Category with Books" },
    });

    // Create a book associated with this category
    const book = await prismaClient.book.create({
      data: {
        title: "Test Book",
        author: "Test Author",
        publicationDate: new Date(),
        publisher: "Test Publisher",
        pages: 100,
        categoryId: categoryWithBooks.id,
      },
    });

    const result = await supertest(web).delete(
      `/api/categories/${categoryWithBooks.id}`,
    );

    expect(result.status).toBe(400);
    expect(result.body.errors).toBe(
      "Cannot delete category that has associated books",
    );

    // Clean up the book
    await prismaClient.book.delete({
      where: { id: book.id },
    });

    // Clean up the category
    await prismaClient.category.delete({
      where: { id: categoryWithBooks.id },
    });
  });
});
