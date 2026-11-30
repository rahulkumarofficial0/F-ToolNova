
import React, { useState } from "react";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const mailto = `mailto:contact@toolnova.com?subject=${encodeURIComponent(
      formData.subject
    )}&body=${encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    )}`;

    window.location.href = mailto;
  };

  return (
    <div className="contact-page">
      <div className="contact-container">
        <span className="contact-badge">GET IN TOUCH</span>
        <h1>Contact Us</h1>
        <p className="contact-intro">
          Have a question, suggestion, or feedback? We'd love to hear from you.
          Send us a message and let's connect.
        </p>

        <div className="contact-content">
          <div className="contact-info">
            <h2>Let's Talk</h2>
            <p>
              We're always looking to improve ToolNova. Your feedback helps us
              make our tools better and more useful.
            </p>

            <div className="contact-info-item">
              <span>✉️</span>
              <div>
                <h3>Email Support</h3>
                <p>contact@toolnova.com</p>
              </div>
            </div>

            <div className="contact-info-item">
              <span>🌐</span>
              <div>
                <h3>Our Platform</h3>
                <p>ToolNova – Your Smart Digital Toolkit</p>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <label>Your Name</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />

            <label>Subject</label>
            <input
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="How can we help?"
              required
            />

            <label>Your Message</label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Write your message..."
              rows="5"
              required
            />

            <button type="submit">Send Message →</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Contact;
