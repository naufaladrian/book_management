const API_BASE_URL = import.meta.env.VITE_API_URL;

export const booksList = async (params = {}) => {
  const {
    categoryId,
    search,
    publishedFrom,
    publishedTo,
    page = 1,
    size = 10
  } = params;

  const queryParams = new URLSearchParams();

  // Add query parameters if they exist
  if (categoryId) queryParams.append('categoryId', categoryId);
  if (search) queryParams.append('search', search);
  if (publishedFrom) queryParams.append('publishedFrom', publishedFrom);
  if (publishedTo) queryParams.append('publishedTo', publishedTo);
  if (page) queryParams.append('page', page);
  if (size) queryParams.append('size', size);

  const url = `${API_BASE_URL}/books${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

  return await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
};

export const createBook = async (bookData) => {
  return await fetch(`${API_BASE_URL}/books`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(bookData),
  });
};

export const updateBook = async (bookId, bookData) => {
  return await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(bookData),
  });
};

export const deleteBook = async (bookId) => {
  return await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });
};

export const getBookById = async (bookId) => {
  return await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
};
