import express from "express";
import categoryController from "../controller/category-controller.js";
import bookController from "../controller/book-controller.js";

const publicRouter = new express.Router();
publicRouter.post("/api/categories", categoryController.createCategory);
publicRouter.get("/api/categories", categoryController.getAllCategories);
publicRouter.get("/api/categories/:id", categoryController.getCategoryById);
publicRouter.put("/api/categories/:id", categoryController.updateCategory);
publicRouter.delete("/api/categories/:id", categoryController.deleteCategory);

publicRouter.get("/api/books", bookController.getAllBooks);
publicRouter.get("/api/books/:id", bookController.getBookById);
publicRouter.post("/api/books", bookController.createBook);
publicRouter.put("/api/books/:id", bookController.updateBook);
publicRouter.delete("/api/books/:id", bookController.deleteBook);

export { publicRouter };
