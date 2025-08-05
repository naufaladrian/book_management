import { useState } from "react";
import { Trash2, X, AlertTriangle } from "lucide-react";
import { deleteBook } from "../lib/api/BooksApi";

export default function DeleteBookModal({ isOpen, onClose, onSuccess, book }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!book?.id) {
      setError("Invalid book");
      return;
    }

    try {
      setIsDeleting(true);
      setError(null);

      const response = await deleteBook(book.id);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.errors || "Failed to delete book");
      }

      // Reset error and close modal
      setError(null);
      onClose();

      // Call success callback to refresh parent data
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.message);
      console.error("Error deleting book:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!isOpen) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const capitalizeFirst = (str) => {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-3">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Delete Book</h3>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isDeleting}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <p className="text-gray-700 mb-4">
              Are you sure you want to delete this book?
            </p>

            {/* Book Details */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
              <h4 className="font-semibold text-gray-900 mb-2">
                {book?.title}
              </h4>
              <div className="space-y-1 text-sm text-gray-600">
                <div>
                  <strong>Author:</strong> {book?.author}
                </div>
                <div>
                  <strong>Publisher:</strong> {book?.publisher}
                </div>
                <div>
                  <strong>Published:</strong>{" "}
                  {formatDate(book?.publicationDate)}
                </div>
                <div>
                  <strong>Pages:</strong> {book?.pages}
                </div>
                {book?.category && (
                  <div>
                    <strong>Category:</strong>{" "}
                    {capitalizeFirst(book.category.name)}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                  <h4 className="text-red-800 font-medium text-sm mb-1">
                    Warning
                  </h4>
                  <p className="text-red-700 text-sm">
                    This action cannot be undone. The book will be permanently
                    removed from your collection.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isDeleting}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isDeleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Book
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
