import { prismaClient } from "../application/database.js";
import {
  createCategoryValidation,
  getCategoriesValidation,
  updateCategoryValidation,
  getCategoryByIdValidation,
  deleteCategoryValidation,
} from "../validation/category-validation.js";
import { validate } from "../validation/validation.js";
import { ResponseError } from "../error/response-error.js";

const createCategory = async (request) => {
  const category = validate(createCategoryValidation, request);

  const countCategory = await prismaClient.category.count({
    where: {
      name: category.name,
    },
  });
  if (countCategory === 1) {
    throw new ResponseError(400, "Category already exists");
  }

  return prismaClient.category.create({
    data: category,
    select: {
      id: true,
      name: true,
    },
  });
};

const getAllCategories = async (request) => {
  const { page, size } = validate(getCategoriesValidation, request);

  const skip = (page - 1) * size;

  const categories = await prismaClient.category.findMany({
    select: {
      id: true,
      name: true,
      books: true,
    },
    skip: skip,
    take: size,
    orderBy: {
      id: "asc",
    },
  });

  const totalCategories = await prismaClient.category.count();
  const totalPages = Math.ceil(totalCategories / size);

  return {
    data: categories,
    paging: {
      page: page,
      total_item: totalCategories,
      total_page: totalPages,
      size: size,
    },
  };
};

const updateCategory = async (id, request) => {
  const category = validate(updateCategoryValidation, request);

  // Check if category exists
  const existingCategory = await prismaClient.category.findUnique({
    where: { id: id },
  });

  if (!existingCategory) {
    throw new ResponseError(404, "Category not found");
  }

  // Check if name is already used by another category
  const countCategory = await prismaClient.category.count({
    where: {
      name: category.name,
      NOT: {
        id: id,
      },
    },
  });

  if (countCategory === 1) {
    throw new ResponseError(400, "Category name already exists");
  }

  return prismaClient.category.update({
    where: { id: id },
    data: category,
    select: {
      id: true,
      name: true,
    },
  });
};

const getCategoryById = async (id) => {
  const validatedData = validate(getCategoryByIdValidation, { id });

  const category = await prismaClient.category.findUnique({
    where: { id: validatedData.id },
    select: {
      id: true,
      name: true,
      books: true,
    },
  });

  if (!category) {
    throw new ResponseError(404, "Category not found");
  }

  return category;
};

const deleteCategory = async (id) => {
  const validatedData = validate(deleteCategoryValidation, { id });

  const category = await prismaClient.category.findUnique({
    where: { id: validatedData.id },
    select: {
      id: true,
      name: true,
    },
  });

  if (!category) {
    throw new ResponseError(404, "Category not found");
  }

  // Check if category has associated books
  const bookCount = await prismaClient.book.count({
    where: { categoryId: validatedData.id },
  });

  if (bookCount > 0) {
    throw new ResponseError(
      400,
      "Cannot delete category that has associated books",
    );
  }

  await prismaClient.category.delete({
    where: { id: validatedData.id },
  });

  return category;
};

export default {
  createCategory,
  getAllCategories,
  updateCategory,
  getCategoryById,
  deleteCategory,
};
