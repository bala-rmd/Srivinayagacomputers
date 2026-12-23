import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Search, MessageCircle, RefreshCw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { fetchProducts } from "../api/productsApi";
import {
  DEFAULT_CATEGORIES,
  FALLBACK_IMAGE,
  formatSpecifications,
  formatPrice
} from "../utils/productUtils";

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [search, setSearch] = useState(searchParams.get("search") || "");

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "All");
  }, [searchParams]);

  const loadProducts = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchProducts({}, signal);
      if (!signal?.aborted) {
        setProducts(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      if (err.name === "AbortError" || signal?.aborted) {
        return;
      }
      setError(
        err.message || "Unable to load products from the backend server."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProducts(controller.signal);
    return () => controller.abort();
  }, [loadProducts]);

  const categories = useMemo(() => {
    const dynamic = products
      .map((p) => p.category)
      .filter((cat) => cat && !DEFAULT_CATEGORIES.includes(cat));
    return [...DEFAULT_CATEGORIES, ...Array.from(new Set(dynamic))];
  }, [products]);

  const updateUrlParams = (nextCategory, nextSearch) => {
    const nextParams = {};
    if (nextCategory && nextCategory !== "All") {
      nextParams.category = nextCategory;
    }
    if (nextSearch && nextSearch.trim()) {
      nextParams.search = nextSearch;
    }
    setSearchParams(nextParams);
  };

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    updateUrlParams(nextCategory, search);
  };

  const handleSearch = (value) => {
    setSearch(value);
    updateUrlParams(category, value);
  };

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const categoryMatch =
        category === "All" || product.category === category;

      const specsText = formatSpecifications(product);
      const searchableText = [
        product.name,
        product.category,
        product.description,
        specsText
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const searchMatch = !query || searchableText.includes(query);

      return categoryMatch && searchMatch;
    });
  }, [products, category, search]);

  const enquiry = (product) => {
    const message = `Hi Sir, I am interested in ${product.name}. Please share the price and availability.`;
    const url = `https://wa.me/917530069243?text=${encodeURIComponent(
      message
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="page-container">
      <section className="page-banner">
        <span>OUR PRODUCTS</span>

        <h1>
          Discover Our
          <em> Collection.</em>
        </h1>

        <p>Explore computers, components and accessories.</p>
      </section>

      <section className="products-section">
        <div className="product-toolbar">
          <div className="product-filters">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "active-filter" : ""}
                onClick={() => handleCategoryChange(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="product-search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="products-status-banner products-error-banner">
            <p>{error}</p>
            <button type="button" onClick={() => loadProducts()}>
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="products-status-banner">
            <p>Loading products...</p>
          </div>
        ) : (
          <>
            <div className="products-grid">
              {filteredProducts.map((product) => {
                const productId = product._id || product.id;
                const specsDisplay = formatSpecifications(product);
                const isAvailable = product.available !== false;

                return (
                  <div className="product-card" key={productId}>
                    <div className={`product-image${!isAvailable ? " out-of-stock" : ""}`}>
                      <img
                        src={product.image || FALLBACK_IMAGE}
                        alt={product.name}
                        onError={(e) => {
                          if (!e.currentTarget.src.endsWith(FALLBACK_IMAGE)) {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }
                        }}
                      />

                      {!isAvailable && (
                        <span className="product-stock-badge out-of-stock">
                          Out of Stock
                        </span>
                      )}
                    </div>

                    <div className="product-details">
                      <div className="product-meta-row">
                        <span>{product.category}</span>
                        {!isAvailable ? (
                          <span className="product-stock-text out-of-stock">
                            Out of Stock
                          </span>
                        ) : (
                          typeof product.stock === "number" &&
                          product.stock > 0 && (
                            <span className="product-stock-text">
                              {product.stock} in stock
                            </span>
                          )
                        )}
                      </div>

                      <h3>{product.name}</h3>

                      <p>{product.description}</p>

                      {specsDisplay && <small>{specsDisplay}</small>}

                      <div className="product-bottom">
                        <strong>{formatPrice(product.price)}</strong>

                        {isAvailable && (
                          <button
                            type="button"
                            onClick={() => enquiry(product)}
                          >
                            <MessageCircle size={15} />
                            Enquire
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredProducts.length === 0 && !error && (
              <div className="no-products">
                <h3>No products found!</h3>
                <p>Try searching with another product name.</p>

                <button
                  onClick={() => {
                    setCategory("All");
                    setSearch("");
                    setSearchParams({});
                  }}
                >
                  Clear Search
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default Products;
