import Joi from "joi";

const createBookValidation = Joi.object({
  title: Joi.string().required(),
  author: Joi.string().required(),
  publicationDate: Joi.date().required(),
  publisher: Joi.string().required(),
  pages: Joi.number().positive().required(),
  categoryId: Joi.number().positive().required(),
});

const updateBookValidation = Joi.object({
  title: Joi.string().required(),
  author: Joi.string().required(),
  publicationDate: Joi.date().required(),
  publisher: Joi.string().required(),
  pages: Joi.number().positive().required(),
  categoryId: Joi.number().positive().required(),
});

const updateBookByIdValidation = Joi.object({
  id: Joi.number().positive().required(),
});

const deleteBookByIdValidation = Joi.object({
  id: Joi.number().positive().required(),
});

const getBookByIdValidation = Joi.object({
  id: Joi.number().positive().required(),
});

const getAllBooksValidation = Joi.object({
  page: Joi.number().positive().default(1),
  size: Joi.number().positive().max(100).default(10),
  categoryId: Joi.number().positive().optional(),
  search: Joi.string().optional(),
  publishedFrom: Joi.date().optional(),
  publishedTo: Joi.date().optional(),
})
  .custom((value, helpers) => {
    // Validate that publishedFrom is not after publishedTo
    if (
      value.publishedFrom &&
      value.publishedTo &&
      value.publishedFrom > value.publishedTo
    ) {
      return helpers.error("custom.dateRange");
    }
    return value;
  }, "Date range validation")
  .messages({
    "custom.dateRange": "publishedFrom cannot be after publishedTo",
  });

export {
  createBookValidation,
  updateBookValidation,
  updateBookByIdValidation,
  deleteBookByIdValidation,
  getAllBooksValidation,
  getBookByIdValidation,
};
