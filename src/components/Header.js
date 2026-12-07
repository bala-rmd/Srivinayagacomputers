
import React, { useState } from "react";
import { Search, Phone } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Navigation from "./Navigation";

function Header() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();

    const query = search.trim();

    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
      setSearch("");
    }
  };

  return (
    <>
      <header className="header">
        <div className="header-container">

          <Link to="/" className="logo">
            <span className="logo-icon">
              <img src="/images/logo.jpg" alt="Sri Vinayaga Computers logo" />
            </span>
            <span>
              SRI VINAYAGA
              <b> COMPUTERS</b>
            </span>
          </Link>

          <form className="search-box" onSubmit={handleSearch}>
            <button type="submit" aria-label="Search">
              <Search size={17} />
            </button>

            <input
              type="search"
              placeholder="Search laptops, desktops, accessories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <a href="tel:+91 7530069243" className="header-contact">
            <Phone size={17} />
            <span>Contact</span>
          </a>

        </div>
      </header>

      <Navigation />
    </>
  );
}

export default Header;
