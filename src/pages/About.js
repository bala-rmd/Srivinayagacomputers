import React from "react";
import { ShieldCheck, Award, Headphones } from "lucide-react";

function About() {
  return (
    <main className="page-container">

      <section className="page-banner">
        <span>ABOUT OUR SHOP</span>
        <h1>
          Technology Meets
          <em> Trust.</em>
        </h1>
        <p>
          Welcome to Sri Vinayaga Computers,
          your local destination for computer
          sales and service in Ramanathapuram.
        </p>
      </section>

      <section className="about-content">

        <div>
          <img
            src="/images/desktop-computer.jpg"
            alt="Computer workstation"
          />
        </div>

        <div>
          <span className="section-label">WHO WE ARE</span>

          <h2>
            Your Trusted
            <em> Technology Partner</em>
          </h2>

          <p>
            Sri Vinayaga Computers provides computer
            sales, laptop and desktop services,
            hardware upgrades and accessories.
          </p>

          <p>
            Our goal is to help customers choose
            suitable technology based on their
            requirements and budget.
          </p>

          <div className="about-features">
            <p><ShieldCheck /> Quality Products</p>
            <p><Award /> Reliable Service</p>
            <p><Headphones /> Customer Support</p>
          </div>
        </div>

      </section>

    </main>
  );
}

export default About;