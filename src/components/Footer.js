import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, Mail } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <h2>
            <span className="footer-logo-icon">
              <img src="/images/logo.jpg" alt="Sri Vinayaga Computers logo" />
            </span>
            SRI VINAYAGA COMPUTERS
          </h2>

          <p>
            Your trusted destination for computer
            sales, service and accessories.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/products">Products</Link>
        </div>

        <div className="footer-contact">
          <h3>Contact Us</h3>

          <p><MapPin size={16} />
            Ramanathapuram, Tamil Nadu
          </p>

          <p><Phone size={16} />
            +91 7530069243  
          </p>

          <p><Mail size={16} />
            svcrmd711@gmail.com
          </p>

          
        </div>

      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Sri Vinayaga Computers.
        All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;