import { useState, useEffect } from "react";
import { Edit, X } from "lucide-react";
import { updateBook } from "../lib/api/BooksApi";
import { categoryList } from "../lib/api/CategoryApi";

export default function EditBookModal({ isOpen, onClose, onSuccess, book }) {
  const [bookData, setBookData] = useState({
    title: "",
    author: "",
    publisher: "",
    publicationDate: "",
    pages: "",
    categoryId: "",
  });
  const [categories, setCategories] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState(null);

  const fetchCategories = async () => {
    try {
      const response = await categoryList();
      if (response.ok) {
        const result = await response.json();
        setCategories(result.data || []);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  // Update form when book prop changes
  useEffect(() => {
    if (book) {
      const publicationDate = book.publicationDate
        ? new Date(book.publicationDate).toISOString().split("T")[0]
        : "";

      setBookData({
        title: book.title || "",
        author: book.author || "",
        publisher: book.publisher || "",
        publicationDate: publicationDate,
        pages: book.pages ? book.pages.toString() : "",
        categoryId: book.categoryId ? book.categoryId.toString() : "",
      });
    }
  }, [book]);

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen]);

  const handleInputChange = (field, value) => {
    setBookData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    const requiredFields = [
      "title",
      "author",
      "publisher",
      "publicationDate",
      "pages",
      "categoryId",
    ];

    for (const field of requiredFields) {
      if (!bookData[field] || bookData[field].toString().trim() === "") {
        return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
      }
    }

    if (isNaN(bookData.pages) || parseInt(bookData.pages) <= 0) {
      return "Pages must be a valid positive number";
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!book?.id) {
      setError("Invalid book");
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsUpdating(true);
      setError(null);

      const response = await updateBook(book.id, {
        ...bookData,
        pages: parseInt(bookData.pages),
        categoryId: parseInt(bookData.categoryId),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.errors || "Failed to update book");
      }

      // Reset form and close modal
      setBookData({
        title: "",
        author: "",
        publisher: "",
        publicationDate: "",
        pages: "",
        categoryId: "",
      });
      setError(null);
      onClose();

      // Call success callback to refresh parent data
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.message);
      console.error("Error updating book:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClose = () => {
    setBookData({
      title: "",
      author: "",
      publisher: "",
      publicationDate: "",
      pages: "",
      categoryId: "",
    });
    setError(null);
    onClose();
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  const capitalizeFirst = (str) => {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h3 className="text-lg font-semibold text-gray-900">Edit Book</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isUpdating}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="editTitle"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Title
              </label>
              <input
                type="text"
                id="editTitle"
                value={bookData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter book title..."
                disabled={isUpdating}
              />
            </div>

            <div>
              <label
                htmlFor="editAuthor"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Author
              </label>
              <input
                type="text"
                id="editAuthor"
                value={bookData.author}
                onChange={(e) => handleInputChange("author", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter author name..."
                disabled={isUpdating}
              />
            </div>

            <div>
              <label
                htmlFor="editPublisher"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Publisher
              </label>
              <input
                type="text"
                id="editPublisher"
                value={bookData.publisher}
                onChange={(e) => handleInputChange("publisher", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter publisher name..."
                disabled={isUpdating}
              />
            </div>

            <div>
              <label
                htmlFor="editPublicationDate"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Publication Date
              </label>
              <input
                type="date"
                id="editPublicationDate"
                value={bookData.publicationDate}
                onChange={(e) =>
                  handleInputChange("publicationDate", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={isUpdating}
              />
            </div>

            <div>
              <label
                htmlFor="editPages"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Pages
              </label>
              <input
                type="number"
                id="editPages"
                value={bookData.pages}
                onChange={(e) => handleInputChange("pages", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter number of pages..."
                min="1"
                disabled={isUpdating}
              />
            </div>

            <div>
              <label
                htmlFor="editCategoryId"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Category
              </label>
              <select
                id="editCategoryId"
                value={bookData.categoryId}
                onChange={(e) =>
                  handleInputChange("categoryId", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={isUpdating}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {capitalizeFirst(category.name)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              disabled={isUpdating}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdating}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isUpdating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating...
                </>
              ) : (
                <>
                  <Edit className="h-4 w-4 mr-2" />
                  Update Book
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
