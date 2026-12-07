import React, { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Categories from "./pages/Categories";
import Products from "./pages/Products";
import Admin from "./pages/Admin";
import Contact from "./pages/Contact";
import "./App.css";

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  return (
    <>
      <Header />

      <div className="page-transition" key={location.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route path="/categories" element={<Categories />} />

          <Route path="/products" element={<Products />} />

          <Route path="/admin" element={<Admin />} />

          <Route path="/contact" element={<Contact />} />
        </Routes>
      </div>

      <Footer />
    </>
  );
}

export default App;