const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");

dotenv.config({ path: path.join(__dirname, ".env") });

const seedProducts = [
  {
    name: "Laptops",
    category: "Laptops",
    price: 0,
    description: "Reliable laptop for everyday use.",
    specifications: {
      Storage: "SSD Storage",
      OS: "Windows",
      Type: "Laptop"
    },
    image: "/images/laptop.jpg",
    stock: 10,
    available: true
  },
  {
    name: "Refurbished Laptops",
    category: "Laptops",
    price: 0,
    description: "Refurbished laptops for budget-friendly options.",
    specifications: {
      Condition: "Refurbished",
      Value: "Budget-Friendly",
      Quality: "Tested & Reliable"
    },
    image: "/images/refurbished.jpg",
    stock: 8,
    available: true
  },
  {
    name: "Gaming Desktop",
    category: "Desktop PCs",
    price: 0,
    description: "Powerful custom gaming computer.",
    specifications: {
      Chassis: "Gaming Cabinet",
      Graphics: "Dedicated GPU"
    },
    image: "/images/gaming-pc.jpg",
    stock: 5,
    available: true
  },
  {
    name: "Desktop Computer",
    category: "Desktop PCs",
    price: 0,
    description: "Desktop configuration for office use.",
    specifications: {
      Processor: "Intel Processor",
      Memory: "DDR4 RAM"
    },
    image: "/images/desktop-computer.jpg",
    stock: 7,
    available: true
  },
  {
    name: "PC Components",
    category: "Components",
    price: 0,
    description: "Hardware components for PC upgrades.",
    specifications: {
      Parts: "RAM | SSD | Motherboard"
    },
    image: "/images/pc-components.jpg",
    stock: 15,
    available: true
  },
  {
    name: "Motherboards",
    category: "Components",
    price: 0,
    description: "High-performance motherboards for gaming and productivity.",
    specifications: {
      FormFactor: "ATX | Micro-ATX | Mini-ITX"
    },
    image: "/images/motherboards.jpg",
    stock: 12,
    available: true
  },
  {
    name: "RAM",
    category: "Components",
    price: 0,
    description: "High-performance RAM for gaming and productivity.",
    specifications: {
      Type: "DDR4 | DDR5",
      Performance: "Low CL Timing"
    },
    image: "/images/ram.jpg",
    stock: 20,
    available: true
  },
  {
    name: "Storage Devices",
    category: "Components",
    price: 0,
    description: "Reliable storage solutions for your data.",
    specifications: {
      Interface: "SSD | HDD | NVMe"
    },
    image: "/images/storage-devices.jpg",
    stock: 18,
    available: true
  },
  {
    name: "Graphics Cards",
    category: "Components",
    price: 0,
    description: "High-performance graphics cards for gaming and design.",
    specifications: {
      Usage: "Gaming | 3D & Video Design"
    },
    image: "/images/graphics-cards.jpg",
    stock: 6,
    available: true
  },
  {
    name: "Computer Accessories",
    category: "Accessories",
    price: 0,
    description: "Essential computer accessories.",
    specifications: {
      Items: "Keyboard | Mouse | Speakers"
    },
    image: "/images/accessories.jpg",
    stock: 25,
    available: true
  },
  {
    name: "CCTV Cameras",
    category: "Products",
    price: 0,
    description: "High-quality CCTV cameras for security.",
    specifications: {
      Resolution: "HD Resolution",
      Feature: "Night Vision"
    },
    image: "/images/cctv.jpg",
    stock: 14,
    available: true
  },
  {
    name: "Printers",
    category: "Products",
    price: 0,
    description: "Reliable printers for home and office use.",
    specifications: {
      Type: "Inkjet | Laser | Wireless"
    },
    image: "/images/printers.jpg",
    stock: 9,
    available: true
  },
  {
    name: "External Storage Devices",
    category: "Components",
    price: 0,
    description: "Portable external hard drives and SSDs.",
    specifications: {
      Types: "External Hard Drives | SSDs | USB Storage"
    },
    image: "/images/external-storage.jpg",
    stock: 16,
    available: true
  },
  {
    name: "Toners and Ink Cartridges",
    category: "Accessories",
    price: 0,
    description: "Toners and ink cartridges for printers.",
    specifications: {
      Items: "Printer Toners | Ink Cartridges"
    },
    image: "/images/toner-ink.jpg",
    stock: 30,
    available: true
  },
  {
    name: "Computer Cables and Adapters",
    category: "Accessories",
    price: 0,
    description: "Cables and adapters for computer connectivity.",
    specifications: {
      Items: "HDMI Cables | USB Adapters | Ethernet Cables"
    },
    image: "/images/cables-adapters.jpg",
    stock: 40,
    available: true
  },
  {
    name: "Networking Equipment",
    category: "Accessories",
    price: 0,
    description: "Routers, switches, and networking devices.",
    specifications: {
      Items: "Wi-Fi Routers | Switches | Access Points"
    },
    image: "/images/networking.jpg",
    stock: 12,
    available: true
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();
    const existingCount = await Product.countDocuments();
    const addMissing = process.argv.includes("--missing");
    const forceReseed = process.argv.includes("--force");

    if (addMissing && !forceReseed) {
      const existing = await Product.find({}, { name: 1 }).lean();
      const existingNames = new Set(
        existing.map((item) => String(item.name || "").trim().toLowerCase())
      );
      const missingProducts = seedProducts.filter(
        (item) => !existingNames.has(item.name.trim().toLowerCase())
      );

      if (missingProducts.length === 0) {
        console.log("All seed products already exist in the database.");
      } else {
        const inserted = await Product.insertMany(missingProducts);
        console.log(`Added ${inserted.length} missing seed products successfully.`);
      }

      await mongoose.connection.close();
      return;
    }

    if (existingCount > 0 && !forceReseed) {
      console.log(
        `Database already has ${existingCount} products. Pass --missing to add missing seed products, or --force to reseed.`
      );
      await mongoose.connection.close();
      return;
    }

    if (forceReseed) {
      await Product.deleteMany({});
    }

    const inserted = await Product.insertMany(seedProducts);
    console.log(`Seeded ${inserted.length} products successfully.`);
    await mongoose.connection.close();
  } catch (error) {
    console.error("Database seed failed:", error.message);
    process.exit(1);
  }
};

seedDatabase();
