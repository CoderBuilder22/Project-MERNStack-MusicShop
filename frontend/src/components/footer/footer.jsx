import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";
import "./footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <Container>
        <Row className="footer-content">
          <Col lg={6} className="mb-4">
            <h2 className="footer-brand">MusicShop</h2>
            <p className="footer-description">
              Your one-stop shop for all your needs.
              <br />
              Quality products at affordable prices.
            </p>
          </Col>

          <Col md={6} lg={3} className="mb-4">
            <h5 className="footer-title">Contact Us</h5>
            <address className="footer-contact">
              <p>Ariana, Tunisia</p>
              <p>+216 55 666 444</p>
              <p>info@MusicShop.com</p>
            </address>
          </Col>

          <Col md={12} lg={3} className="mb-4">
            <h5 className="footer-title">Follow Us</h5>
            <div className="footer-social">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
              >
                <FaFacebookF />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
              >
                <FaInstagram />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
              >
                <i className="fab fa-twitter"></i>
                <FaTwitter />
              </a>
            </div>
          </Col>
        </Row>

        <Row>
          <Col className="text-center copyright">
            <p>© 2025 MusicShop. All Rights Reserved.</p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
