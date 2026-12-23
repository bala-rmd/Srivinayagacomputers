import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Admin from "./pages/Admin";
import * as productsApi from "./api/productsApi";

const mockSetSearchParams = jest.fn();

jest.mock(
  "react-router-dom",
  () => ({
    Link: ({ to, children, ...rest }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
    useSearchParams: () => [new URLSearchParams(), mockSetSearchParams]
  }),
  { virtual: true }
);

jest.mock("./api/productsApi");

const sampleProducts = [
  {
    _id: "1",
    name: "Gaming Desktop",
    category: "Desktop PCs",
    price: 55000,
    description: "Powerful custom gaming computer.",
    specifications: { GPU: "RTX 4060", RAM: "16GB" },
    image: "/images/gaming-pc.jpg",
    stock: 4,
    available: true
  },
  {
    _id: "2",
    name: "Refurbished Laptops",
    category: "Laptops",
    price: 0,
    description: "Refurbished laptops for budget-friendly options.",
    specifications: { Condition: "Refurbished" },
    image: "/images/refurbished.jpg",
    stock: 6,
    available: true
  }
];

test("renders Home page hero, categories, and services without errors", () => {
  render(<Home />);

  expect(screen.getByText(/YOUR LOCAL TECH DESTINATION/i)).toBeInTheDocument();
  expect(screen.getByText(/Gaming PC Builds/i)).toBeInTheDocument();
  expect(screen.getByText(/Laptop & Desktop Service/i)).toBeInTheDocument();
});

describe("Public Products page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    productsApi.fetchProducts.mockResolvedValue(sampleProducts);
  });

  test("fetches and renders products without exposing Add or Manage buttons", async () => {
    render(<Products />);

    expect(screen.getByText(/Loading products/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Gaming Desktop")).toBeInTheDocument();
    });

    expect(screen.getByText("Refurbished Laptops")).toBeInTheDocument();
    expect(screen.getByText("₹55,000")).toBeInTheDocument();
    expect(screen.getByText("Price on enquiry")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Add Product/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Manage/i })
    ).not.toBeInTheDocument();
  });

  test("shows error banner and retries when backend request fails", async () => {
    productsApi.fetchProducts
      .mockRejectedValueOnce(new Error("Backend unreachable"))
      .mockResolvedValueOnce(sampleProducts);

    render(<Products />);

    await waitFor(() => {
      expect(screen.getByText("Backend unreachable")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Retry/i }));

    await waitFor(() => {
      expect(screen.getByText("Gaming Desktop")).toBeInTheDocument();
    });
    expect(productsApi.fetchProducts).toHaveBeenCalledTimes(2);
  });

  test("hides Enquire button for out-of-stock products", async () => {
    productsApi.fetchProducts.mockResolvedValueOnce([
      {
        ...sampleProducts[0],
        available: false
      }
    ]);

    render(<Products />);

    await waitFor(() => {
      expect(screen.getByText("Gaming Desktop")).toBeInTheDocument();
    });

    expect(
      screen.queryByRole("button", { name: /Enquire/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByAltText("Gaming Desktop").closest(".product-image")
    ).toHaveClass("out-of-stock");
  });
});

describe("Admin page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
    productsApi.fetchProducts.mockResolvedValue(sampleProducts);
  });

  test("signs in as admin and adds a new product", async () => {
    productsApi.adminLogin.mockResolvedValue({ token: "admin-jwt-token" });
    productsApi.verifyAdminToken.mockResolvedValue({ ok: true, role: "admin" });
    productsApi.createProduct.mockResolvedValue({
      _id: "3",
      name: "Wireless Mouse",
      category: "Accessories",
      price: 1200,
      description: "Ergonomic wireless mouse.",
      specifications: { DPI: "1600" },
      image: "/images/laptop.jpg",
      stock: 10,
      available: true
    });

    render(<Admin />);

    fireEvent.change(screen.getByPlaceholderText(/Enter admin password/i), {
      target: { value: "svcadmin123" }
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByText("Gaming Desktop")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Add Product/i }));
    fireEvent.change(screen.getByPlaceholderText(/ASUS ROG Gaming Laptop/i), {
      target: { value: "Wireless Mouse" }
    });
    fireEvent.click(screen.getByRole("button", { name: /Save Product/i }));

    await waitFor(() => {
      expect(productsApi.createProduct).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Wireless Mouse" }),
        "admin-jwt-token"
      );
    });
    expect(await screen.findByText("Wireless Mouse")).toBeInTheDocument();
  });

  test("replaces delete button with out-of-stock toggle and marks image out of stock", async () => {
    productsApi.verifyAdminToken.mockResolvedValue({ ok: true, role: "admin" });
    productsApi.updateProduct.mockResolvedValue({
      ...sampleProducts[0],
      available: false
    });
    sessionStorage.setItem("svc_admin_token", "admin-jwt-token");

    render(<Admin />);

    await waitFor(() => {
      expect(screen.getByText("Gaming Desktop")).toBeInTheDocument();
    });

    expect(
      screen.queryByRole("button", { name: /Delete Gaming Desktop/i })
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Mark Gaming Desktop out of stock/i })
    );

    await waitFor(() => {
      expect(productsApi.updateProduct).toHaveBeenCalledWith(
        "1",
        { available: false },
        "admin-jwt-token"
      );
      expect(
        screen.getByAltText("Gaming Desktop").closest(".product-image")
      ).toHaveClass("out-of-stock");
    });

    expect(
      screen.getByRole("button", { name: /Mark Gaming Desktop in stock/i })
    ).toBeInTheDocument();
  });
});
