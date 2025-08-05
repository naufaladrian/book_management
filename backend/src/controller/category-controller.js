import categoryService from "../service/category-service.js";

const createCategory = async (req, res, next) => {
  try {
    const result = await categoryService.createCategory(req.body);
    res.status(201).json({
      message: "Category created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllCategories = async (req, res, next) => {
  try {
    const request = {
      page: parseInt(req.query.page) || 1,
      size: parseInt(req.query.size) || 10,
    };
    const result = await categoryService.getAllCategories(request);
    res.status(200).json({
      message: "Categories retrieved successfully",
      data: result.data,
      paging: result.paging,
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const categoryId = parseInt(req.params.id);

    // Check if ID is valid number
    if (isNaN(categoryId)) {
      return res.status(404).json({
        errors: "Category not found",
      });
    }

    const result = await categoryService.updateCategory(categoryId, req.body);
    res.status(200).json({
      message: "Category updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const categoryId = parseInt(req.params.id);

    // Check if ID is valid positive number
    if (isNaN(categoryId) || categoryId <= 0) {
      return res.status(404).json({
        errors: "Category not found",
      });
    }

    const result = await categoryService.getCategoryById(categoryId);
    res.status(200).json({
      message: "Category retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const categoryId = parseInt(req.params.id);

    // Check if ID is valid positive number
    if (isNaN(categoryId) || categoryId <= 0) {
      return res.status(404).json({
        errors: "Category not found",
      });
    }

    const result = await categoryService.deleteCategory(categoryId);
    res.status(200).json({
      message: "Category deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createCategory,
  getAllCategories,
  updateCategory,
  getCategoryById,
  deleteCategory,
};
