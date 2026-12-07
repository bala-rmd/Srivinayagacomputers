function getApiBaseUrl() {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL.replace(/\/+$/, "");
  }

  if (
    typeof window !== "undefined" &&
    window.location &&
    window.location.hostname &&
    window.location.protocol.startsWith("http")
  ) {
    if (window.location.port === "5000") {
      return "";
    }
    return `${window.location.protocol}//${window.location.hostname}:5000`;
  }

  return "http://localhost:5000";
}

const API_BASE_URL = getApiBaseUrl();

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers
    });
  } catch (err) {
    if (err && err.name === "AbortError") {
      throw err;
    }
    throw new Error(
      `Unable to reach the backend server at ${API_BASE_URL || window.location.origin}. Make sure the backend is running on port 5000.`
    );
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && data.message) ||
      `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function fetchProducts(params = {}, signal) {
  const query = new URLSearchParams();
  if (params.category && params.category !== "All") {
    query.set("category", params.category);
  }
  if (params.search && params.search.trim()) {
    query.set("search", params.search.trim());
  }

  const qs = query.toString();
  return request(`/api/products${qs ? `?${qs}` : ""}`, { signal });
}

export function adminLogin(password) {
  return request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ password })
  });
}

export function verifyAdminToken(token) {
  return request("/api/admin/verify", {
    headers: authHeaders(token)
  });
}

export function createProduct(productData, token) {
  return request("/api/products", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(productData)
  });
}

export function updateProduct(id, productData, token) {
  return request(`/api/products/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(productData)
  });
}

export function deleteProduct(id, token) {
  return request(`/api/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: authHeaders(token)
  });
}

export function checkHealth() {
  return request("/api/health");
}
