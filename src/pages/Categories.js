import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const categories = [
  {
    name: "Laptops",
    category: "Laptops",
    description: "Laptops for office, education and gaming.",
    image: "/images/laptop.jpg"
  },
  {
    name: "Desktop Computers",
    category: "Desktop PCs",
    description: "Powerful desktop configurations.",
    image: "/images/desktop-computer.jpg"
  },
  {
    name: "PC Components",
    category: "Components",
    description: "Processors, RAM, motherboards and more.",
    image: "/images/pc-components.jpg"
  },
  {
    name: "Accessories",
    category: "Accessories",
    description: "Keyboards, mouse, speakers and accessories.",
    image: "/images/accessories.jpg"
  }
];

function Categories() {
  return (
    <main className="page-container">

      <section className="page-banner">
        <span>OUR COLLECTION</span>
        <h1>
          Explore Our
          <em> Categories.</em>
        </h1>
        <p>
          Find the right technology for your needs.
        </p>
      </section>

      <section className="category-grid category-page-grid">

        {categories.map((item) => (

          <Link
            to={`/products?category=${encodeURIComponent(item.category)}`}
            className="category-card"
            key={item.name}
          >

            <img src={item.image} alt={item.name} />

            <div className="category-overlay">
              <div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </div>

              <ArrowUpRight />

            </div>

          </Link>

        ))}

      </section>

    </main>
  );
}

export default Categories;