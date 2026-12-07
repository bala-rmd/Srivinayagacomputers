export const DEFAULT_CATEGORIES = [
  "All",
  "Laptops",
  "Desktop PCs",
  "Components",
  "Accessories",
  "Products"
];

export const FALLBACK_IMAGE = "/images/desktop-computer.jpg";

export const IMAGE_OPTIONS = [
  { label: "Laptop", value: "/images/laptop.jpg" },
  { label: "Refurbished Laptop", value: "/images/refurbished.jpg" },
  { label: "Gaming PC", value: "/images/gaming-pc.jpg" },
  { label: "Desktop Setup", value: "/images/desktop-computer.jpg" },
  { label: "PC Components", value: "/images/pc-components.jpg" },
  { label: "Motherboards", value: "/images/motherboards.jpg" },
  { label: "RAM Memory", value: "/images/ram.jpg" },
  { label: "Storage Devices", value: "/images/storage-devices.jpg" },
  { label: "Graphics Cards", value: "/images/graphics-cards.jpg" },
  { label: "Accessories", value: "/images/accessories.jpg" },
  { label: "Keyboards", value: "/images/keyboard.jpg" },
  { label: "Mouse", value: "/images/mouse.jpg" },
  { label: "USB Drives", value: "/images/usb-drives.jpg" },
  { label: "Monitors", value: "/images/monitors.jpg" },
  { label: "Webcams", value: "/images/webcams.jpg" },
  { label: "Speakers", value: "/images/speakers.jpg" },
  { label: "Headphones", value: "/images/headphones.jpg" },
  { label: "Pendrive", value: "/images/pendrive.jpg" },
  { label: "CCTV Cameras", value: "/images/cctv.jpg" },
  { label: "Printers", value: "/images/printers.jpg" },
  { label: "External Storage", value: "/images/external-storage.jpg" },
  { label: "Toners & Ink", value: "/images/toner-ink.jpg" },
  { label: "Cables & Adapters", value: "/images/cables-adapters.jpg" },
  { label: "Networking", value: "/images/networking.jpg" }
];

export function formatSpecifications(product) {
  if (
    product.specifications &&
    typeof product.specifications === "object" &&
    !Array.isArray(product.specifications)
  ) {
    const entries = Object.entries(product.specifications).filter(
      ([, val]) => val !== undefined && val !== null && String(val).trim() !== ""
    );
    if (entries.length > 0) {
      return entries.map(([, val]) => val).join(" | ");
    }
  }
  return product.specs || "";
}

export function specificationsToInput(specifications) {
  if (!specifications || typeof specifications !== "object") {
    return "";
  }
  return Object.entries(specifications)
    .filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== "")
    .map(([key, val]) => `${key}: ${val}`)
    .join(" | ");
}

export function parseSpecsInput(rawSpecs) {
  const specsMap = {};
  if (!rawSpecs || !rawSpecs.trim()) {
    return specsMap;
  }

  rawSpecs
    .split(/[|,\n]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .forEach((part, index) => {
      const colonIdx = part.indexOf(":");
      if (colonIdx > 0) {
        const key = part.slice(0, colonIdx).trim();
        const val = part.slice(colonIdx + 1).trim();
        if (key && val) {
          specsMap[key] = val;
        }
      } else {
        specsMap[`Spec ${index + 1}`] = part;
      }
    });

  return specsMap;
}

export function formatPrice(price) {
  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return "Price on enquiry";
  }
  return `₹${numericPrice.toLocaleString("en-IN")}`;
}
