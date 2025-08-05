import { BrowserRouter, Routes, Route } from "react-router";
import HomePage from "../pages/Home";
import CategoriesPage from "../pages/Categories";
import BooksPage from "../pages/Books";
import Layout from "../components/Layout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/books" element={<BooksPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
