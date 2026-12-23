import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Lock,
  Plus,
  Ban,
  CheckCircle,
  Pencil,
  LogOut,
  RefreshCw,
  Search,
  X
} from "lucide-react";
import {
  adminLogin,
  verifyAdminToken,
  fetchProducts,
  createProduct,
  updateProduct
} from "../api/productsApi";
import {
  DEFAULT_CATEGORIES,
  FALLBACK_IMAGE,
  IMAGE_OPTIONS,
  formatSpecifications,
  specificationsToInput,
  parseSpecsInput,
  formatPrice
} from "../utils/productUtils";

const ADMIN_TOKEN_KEY = "svc_admin_token";

const EMPTY_FORM = {
  name: "",
  category: "Laptops",
  price: "",
  stock: "5",
  description: "",
  image: "/images/laptop.jpg",
  specsText: "",
  available: true
};

function Admin() {
  const [token, setToken] = useState(
    () => sessionStorage.getItem(ADMIN_TOKEN_KEY) || ""
  );
  const [checkingAuth, setCheckingAuth] = useState(Boolean(token));
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [togglingStockId, setTogglingStockId] = useState("");

  const handleLogout = useCallback((message = "") => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken("");
    setProducts([]);
    if (message) {
      setAuthError(message);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    let cancelled = false;
    setCheckingAuth(true);
    verifyAdminToken(token)
      .then(() => {
        if (!cancelled) {
          setCheckingAuth(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          handleLogout("Session expired. Please sign in again.");
          setCheckingAuth(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, handleLogout]);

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
      setError(err.message || "Unable to load products.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!token || checkingAuth) {
      return;
    }
    const controller = new AbortController();
    loadProducts(controller.signal);
    return () => controller.abort();
  }, [token, checkingAuth, loadProducts]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (!password) {
      setAuthError("Please enter the admin password.");
      return;
    }

    setLoggingIn(true);
    try {
      const result = await adminLogin(password);
      sessionStorage.setItem(ADMIN_TOKEN_KEY, result.token);
      setToken(result.token);
      setPassword("");
    } catch (err) {
      setAuthError(err.message || "Invalid admin password.");
    } finally {
      setLoggingIn(false);
    }
  };

  const openAddModal = () => {
    setEditingId("");
    setFormData(EMPTY_FORM);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id || product.id);
    setFormData({
      name: product.name || "",
      category: product.category || "Laptops",
      price: product.price !== undefined ? String(product.price) : "0",
      stock: product.stock !== undefined ? String(product.stock) : "0",
      description: product.description || "",
      image: product.image || FALLBACK_IMAGE,
      specsText: specificationsToInput(product.specifications),
      available: product.available !== false
    });
    setFormError("");
    setShowModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.name.trim()) {
      setFormError("Product name is required.");
      return;
    }

    const parsedPrice = formData.price === "" ? 0 : Number(formData.price);
    const parsedStock = formData.stock === "" ? 0 : Number(formData.stock);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormError("Please enter a valid price (0 for Price on enquiry).");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      category: formData.category.trim() || "Products",
      price: parsedPrice,
      stock: Number.isFinite(parsedStock) && parsedStock >= 0 ? parsedStock : 0,
      description: formData.description.trim(),
      image: formData.image.trim() || FALLBACK_IMAGE,
      specifications: parseSpecsInput(formData.specsText),
      available: formData.available
    };

    setSubmitting(true);
    try {
      if (editingId) {
        const updated = await updateProduct(editingId, payload, token);
        setProducts((prev) =>
          prev.map((item) =>
            (item._id || item.id) === editingId ? updated : item
          )
        );
      } else {
        const created = await createProduct(payload, token);
        setProducts((prev) => [created, ...prev]);
      }
      setShowModal(false);
      setEditingId("");
      setFormData(EMPTY_FORM);
    } catch (err) {
      if (err.status === 401) {
        setShowModal(false);
        handleLogout("Admin session expired. Please sign in again.");
        return;
      }
      setFormError(err.message || "Failed to save product.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStock = async (product) => {
    const id = product._id || product.id;
    if (!id) {
      return;
    }

    const nextAvailable = product.available === false;
    setTogglingStockId(id);
    setError("");
    try {
      const updated = await updateProduct(id, { available: nextAvailable }, token);
      setProducts((prev) =>
        prev.map((item) => ((item._id || item.id) === id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        handleLogout("Admin session expired. Please sign in again.");
        return;
      }
      setError(err.message || "Failed to update stock status.");
    } finally {
      setTogglingStockId("");
    }
  };

  const categories = useMemo(() => {
    const dynamic = products
      .map((p) => p.category)
      .filter((cat) => cat && !DEFAULT_CATEGORIES.includes(cat));
    return [...DEFAULT_CATEGORIES, ...Array.from(new Set(dynamic))];
  }, [products]);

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
      return categoryMatch && (!query || searchableText.includes(query));
    });
  }, [products, category, search]);

  if (checkingAuth) {
    return (
      <main className="page-container">
        <section className="admin-auth-section">
          <div className="admin-auth-card">
            <p>Verifying admin session...</p>
          </div>
        </section>
      </main>
    );
  }

  if (!token) {
    return (
      <main className="page-container">
        <section className="page-banner">
          <span>ADMIN ACCESS</span>
          <h1>
            Store <em>Management.</em>
          </h1>
          <p>Sign in with your admin password to add, edit, or update product stock status.</p>
        </section>

        <section className="admin-auth-section">
          <form className="admin-auth-card" onSubmit={handleLogin}>
            <div className="admin-auth-icon">
              <Lock size={22} />
            </div>

            <h2>Admin Sign In</h2>
            <p>Only authorized store administrators can modify inventory.</p>

            {authError && <p className="form-error-msg">{authError}</p>}

            <label>
              Admin Password
              <input
                type="password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </label>

            <button
              type="submit"
              className="btn-save admin-login-btn"
              disabled={loggingIn}
            >
              {loggingIn ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="page-container">
      <section className="page-banner">
        <span>ADMIN PANEL</span>
        <h1>
          Manage <em>Products.</em>
        </h1>
        <p>Add, edit, or mark products in or out of stock.</p>
      </section>

      <section className="products-section">
        <div className="product-toolbar">
          <div className="product-filters">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "active-filter" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="product-toolbar-actions">
            <div className="product-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="toolbar-add-btn"
              onClick={openAddModal}
            >
              <Plus size={15} />
              <span>Add Product</span>
            </button>

            <button
              type="button"
              className="toolbar-action-btn"
              onClick={() => handleLogout()}
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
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
                      <span
                        className={`product-stock-text${!isAvailable ? " out-of-stock" : ""}`}
                      >
                        {isAvailable
                          ? `Stock: ${product.stock ?? 0}`
                          : "Out of Stock"}
                      </span>
                    </div>

                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    {specsDisplay && <small>{specsDisplay}</small>}

                    <div className="product-bottom">
                      <strong>{formatPrice(product.price)}</strong>

                      <div className="product-card-actions">
                        <button
                          type="button"
                          className="product-edit-btn"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.name}`}
                          title="Edit product"
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          type="button"
                          className={`product-stock-toggle-btn ${
                            isAvailable ? "mark-out" : "mark-in"
                          }`}
                          disabled={togglingStockId === productId}
                          onClick={() => handleToggleStock(product)}
                          aria-label={
                            isAvailable
                              ? `Mark ${product.name} out of stock`
                              : `Mark ${product.name} in stock`
                          }
                          title={
                            isAvailable
                              ? "Mark Out of Stock"
                              : "Mark In Stock"
                          }
                        >
                          {isAvailable ? (
                            <Ban size={14} />
                          ) : (
                            <CheckCircle size={14} />
                          )}
                          <span>
                            {isAvailable ? "Out of Stock" : "In Stock"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div
            className="product-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-product-modal-title"
          >
            <div className="product-modal-header">
              <h2 id="admin-product-modal-title">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className="product-form" onSubmit={handleSaveProduct}>
              {formError && <p className="form-error-msg">{formError}</p>}

              <label>
                Product Name *
                <input
                  type="text"
                  required
                  placeholder="e.g. ASUS ROG Gaming Laptop"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </label>

              <div className="form-row">
                <label>
                  Category *
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                  >
                    {DEFAULT_CATEGORIES.filter((c) => c !== "All").map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label>
                  Price (₹, 0 = On Enquiry)
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                  />
                </label>
              </div>

              <div className="form-row">
                <label>
                  Stock Quantity
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                  />
                </label>

                <label>
                  Image
                  <select
                    value={formData.image}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                  >
                    {IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label>
                Description
                <textarea
                  rows="2"
                  placeholder="Short product description..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </label>

              <label>
                Specifications (separate with | or comma)
                <input
                  type="text"
                  placeholder="e.g. Processor: Intel i5 | RAM: 16GB | Storage: 512GB SSD"
                  value={formData.specsText}
                  onChange={(e) =>
                    setFormData({ ...formData, specsText: e.target.value })
                  }
                />
              </label>

              <label className="form-checkbox">
                <input
                  type="checkbox"
                  checked={formData.available}
                  onChange={(e) =>
                    setFormData({ ...formData, available: e.target.checked })
                  }
                />
                <span>Available for enquiry / sale</span>
              </label>

              <div className="product-form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-save"
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default Admin;
