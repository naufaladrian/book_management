import { BookOpen, FolderOpen, Home } from "lucide-react";
import { Link, useLocation } from "react-router";

export default function Navbar() {
  const location = useLocation();

  return (
    <>
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <h1 className="ml-3 text-2xl font-bold text-gray-900">
                BookManager
              </h1>
            </div>
            <div className="text-sm text-gray-500">
              Manage your book collection
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <Link
              to="/"
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                location.pathname === "/"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <Home className="h-5 w-5 inline mr-2" />
              Home
            </Link>
            <Link
              to="/categories"
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                location.pathname === "/categories"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <FolderOpen className="h-5 w-5 inline mr-2" />
              Book Categories
            </Link>
            <Link
              to="/books"
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                location.pathname === "/books"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <BookOpen className="h-5 w-5 inline mr-2" />
              Books Collection
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
