import Joi from "joi";

const createCategoryValidation = Joi.object({
  name: Joi.string().required(),
});

const getCategoriesValidation = Joi.object({
  page: Joi.number().positive().default(1),
  size: Joi.number().positive().max(100).default(10),
});

const updateCategoryValidation = Joi.object({
  name: Joi.string().required(),
});

const getCategoryByIdValidation = Joi.object({
  id: Joi.number().positive().required(),
});

const deleteCategoryValidation = Joi.object({
  id: Joi.number().positive().required(),
});

export {
  createCategoryValidation,
  getCategoriesValidation,
  updateCategoryValidation,
  getCategoryByIdValidation,
  deleteCategoryValidation,
};
