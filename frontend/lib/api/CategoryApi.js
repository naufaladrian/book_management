export const categoryList = async () => {
  return await fetch(`${import.meta.env.VITE_API_URL}/categories`);
};

export const createCategory = async (categoryData) => {
  return await fetch(`${import.meta.env.VITE_API_URL}/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(categoryData),
  });
};

export const updateCategory = async (categoryId, categoryData) => {
  return await fetch(
    `${import.meta.env.VITE_API_URL}/categories/${categoryId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(categoryData),
    },
  );
};

export const deleteCategory = async (categoryId) => {
  return await fetch(
    `${import.meta.env.VITE_API_URL}/categories/${categoryId}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
};
