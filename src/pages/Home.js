import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  Monitor,
  ShieldCheck,
  Wrench,
  Truck
} from "lucide-react";

function Home() {
  return (
    <main>

      {/* HERO SECTION */}

      <section className="hero">

        <div className="hero-content">

          <span className="hero-badge">
            <Sparkles size={14} />
            YOUR LOCAL TECH DESTINATION
          </span>

          <h1>
            Technology for
            <span> Creators,</span>
            <span> Gamers &</span>
            <span> Innovators.</span>
          </h1>

          <p>
            From powerful gaming PCs to everyday laptops,
            expert repairs and essential accessories.
            Everything you need under one roof.
          </p>

          <div className="hero-buttons">

            <Link to="/products" className="btn-primary">
              Explore Products <ArrowRight size={17} />
            </Link>

            <Link to="/about" className="btn-secondary">
              Discover More
            </Link>

          </div>

          <div className="hero-stats">
            <div>
              <h2>Sales</h2>
              <p>Quality Products</p>
            </div>

            <div>
              <h2>Service</h2>
              <p>Expert Support</p>
            </div>

            <div>
              <h2>24/7</h2>
              <p>Customer Enquiry</p>
            </div>
          </div>

        </div>

        <div className="hero-image">
          <img
            src="/images/gaming-pc.jpg"
            alt="Gaming PC setup"
          />

          <div className="featured-card">
            <div>
              <small>FEATURED COLLECTION</small>
              <h3>Gaming PC Builds</h3>
            </div>

            <Link to="/products">
              <ArrowRight />
            </Link>
          </div>

        </div>

      </section>


      {/* CATEGORY SECTION */}

      <section className="section">

        <div className="section-heading">
          <span>EXPLORE OUR RANGE</span>
          <h2>
            Find Your <em>Next Upgrade</em>
          </h2>
          <p>
            Discover computers and accessories
            for every requirement.
          </p>
        </div>

        <div className="products-grid">

          {[
            {
              name: "Laptops",
              category: "Laptops",
              image: "/images/laptop.jpg"
            },
            {
              name: "Desktop PCs",
              category: "Desktop PCs",
              image: "/images/desktop-computer.jpg"
            },
            {
              name: "PC Components",
              category: "Components",
              image: "/images/pc-components.jpg"
            },
            {
              name: "Accessories",
              category: "Accessories",
              image: "/images/accessories.jpg"
            },

            {
              name: "Products",
              category: "Products",
              image: "/images/printers.jpg"
            }
          ].map((item) => (

            <Link
              to={`/products?category=${encodeURIComponent(item.category)}`}
              className="category-card"
              key={item.name}
            >

              <img src={item.image} alt={item.name} />

              <div className="category-overlay">
                <h3>{item.name}</h3>
                <ArrowRight />
              </div>

            </Link>

          ))}

        </div>

      </section>


      {/* SERVICES */}

      <section className="section services-section">

        <div className="section-heading">
          <span>OUR SERVICES</span>
          <h2>
            Technology Support,
            <em> Done Right.</em>
          </h2>
        </div>

        <div className="services-grid">

          {[
            {
              icon: <Monitor />,
              title: "Laptop & Desktop Service",
              text: "Professional computer repair and maintenance."
            },
            {
              icon: <Wrench />,
              title: "OS Installation",
              text: "Windows installation and system configuration."
            },
            {
              icon: <ShieldCheck />,
              title: "Virus Removal",
              text: "Security, antivirus and system cleanup."
            },
            {
              icon: <Truck />,
              title: "Custom PC Builds",
              text: "Computer configurations for your budget."
            }
          ].map((service) => (

            <div className="service-card" key={service.title}>

              <div className="service-icon">
                {service.icon}
              </div>

              <h3>{service.title}</h3>
              <p>{service.text}</p>

            </div>

          ))}

        </div>

      </section>

    </main>
  );
}

export default Home;