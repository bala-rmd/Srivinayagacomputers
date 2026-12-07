
import React from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ArrowUpRight,
  Navigation
} from "lucide-react";

function Contact() {
  const phone = "75300 69243";
  const phoneDigits = "7530069243";

  const address =
    "Sri Vinayaga Computers, No. 105, Annal Gandhi Adigal Salai, Vandikara Street, Register Office Opposite, Ramanathapuram, Tamil Nadu 623501";

  const whatsappMessage =
    "Hello Sri Vinayaga Computers, I would like to enquire about your products and services.";

  const whatsappLink = `https://wa.me/91${phoneDigits}?text=${encodeURIComponent(whatsappMessage)}`;

  const mapLink =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(address);

  return (
    <main className="contact-page">

      {/* HERO */}

      <section className="contact-hero">
        <div className="contact-container">
          <span className="contact-eyebrow">
            GET IN TOUCH
          </span>

          <h1>
            Let's Talk
            <em> Technology.</em>
          </h1>

          <p>
            Have a question about a laptop, desktop,
            accessories or computer service?
            We're here to help.
          </p>
        </div>
      </section>

      {/* CONTACT CONTENT */}

      <section className="contact-section">
        <div className="contact-container contact-grid">

          {/* LEFT SIDE */}

          <div className="contact-information">

            <span className="contact-eyebrow">
              CONTACT INFORMATION
            </span>

            <h2>
              We'd Love to
              <em> Hear From You.</em>
            </h2>

            <p className="contact-description">
              Visit our store or contact us directly.
              Our team can help you find the right
              technology for your needs.
            </p>

            <div className="contact-items">

              <div className="contact-item">
                <div className="contact-icon">
                  <MapPin />
                </div>

                <div>
                  <h3>Our Store</h3>
                  <p>{address}</p>

                  <a href={mapLink} target="_blank" rel="noreferrer">
                    Get Directions <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <Phone />
                </div>

                <div>
                  <h3>Phone Number</h3>
                  <p>{phone}</p>

                  <a href={`tel:+91${phoneDigits}`}>
                    Call Us <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <Mail />
                </div>

                <div>
                  <h3>Email Address</h3>
                  <p>svcrmd711@gmail.com</p>

                  <a href="mailto:svcrmd711@gmail.com">
                    Send Email <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <Clock />
                </div>

                <div>
                  <h3>Business Hours</h3>
                  <p>Contact us to confirm today's opening hours.</p>
                </div>
              </div>

            </div>
          </div>

          {/* RIGHT SIDE */}

          <div className="contact-card">

            <div className="contact-card-top">
              <span className="contact-eyebrow">
                SRI VINAYAGA COMPUTERS
              </span>

              <div className="contact-card-icon">
                <MessageCircle size={28} />
              </div>
            </div>

            <h2>
              How Can We
              <em> Help You?</em>
            </h2>

            <p>
              Looking for a new laptop, custom PC build,
              hardware upgrade or computer repair?
              Send us your enquiry directly.
            </p>

            <a href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="contact-whatsapp"
            >
              <MessageCircle size={19} />
              Chat on WhatsApp
              <ArrowUpRight size={17} />
            </a>

            <a href={`tel:+91${phoneDigits}`} className="contact-call">
              <Phone size={17} />
              Call {phone}
            </a>

            <div className="contact-card-footer">
              <span className="online-dot"></span>
              Ready to assist with your enquiry
            </div>

          </div>

        </div>
      </section>

      {/* MAP */}

      <section className="map-section">
        <div className="contact-container">

          <div className="map-heading">
            <div>
              <span className="contact-eyebrow">
                FIND OUR STORE
              </span>

              <h2>
                Visit <em>Us.</em>
              </h2>
            </div>

            <a href={mapLink} target="_blank" rel="noreferrer">
              <Navigation size={16} />
              Open in Google Maps
            </a>
          </div>

          <div className="map-frame">
            <iframe
              title="Sri Vinayaga Computers Location"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
              width="100%"
              height="350"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

        </div>
      </section>

    </main>
  );
}

export default Contact;
