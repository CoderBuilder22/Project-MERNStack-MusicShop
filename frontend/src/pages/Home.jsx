import React, { useEffect, useState } from "react";
import "./home.css";
import Header from "../components/header/header.jsx";
import { getProduits, ajouterAuPanier } from "../api/api";
import { Link, useNavigate } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";

// Import images directly
import image1 from "./StaticUploads/HomePageImage(1).jpg";
import image2 from "./StaticUploads/HomePageImage(2).jpg";
import image3 from "./StaticUploads/HomePageImage(3).jpg";

import ArturiaImage from "./StaticUploads/brandImage(1).jpg";
import MAudioImage from "./StaticUploads/brandImage(2).jpg";
import CaschaImage from "./StaticUploads/brandImage(3).jpg";
import AlesisImage from "./StaticUploads/brandImage(4).jpg";
import FishmanImage from "./StaticUploads/brandImage(5).jpg";
import ZalenciaImage from "./StaticUploads/brandImage(6).jpg";
import PuntosImage from "./StaticUploads/brandImage(7).jpg";
import VicFiethImage from "./StaticUploads/brandImage(8).jpg";

import dj from "./StaticUploads/dj.jpg";
import guitar from "./StaticUploads/guitare.jpg";
import piano from "./StaticUploads/piano.jpg";
import oriental from "./StaticUploads/orientalInstrument.png";
import ensemble from "./StaticUploads/ensemble.jpg";
import percussion from "./StaticUploads/percussion.jpg";

const images = [image1, image2, image3];

const brandImages = [
  { name: "Korg", image: ArturiaImage },
  { name: "Gibson", image: MAudioImage },
  { name: "Yamaha", image: CaschaImage },
  { name: "Casio", image: AlesisImage },
  { name: "Fender", image: FishmanImage },
  { name: "Roland", image: ZalenciaImage },
  { name: "Ibanez", image: PuntosImage },
  { name: "Sennheiser", image: VicFiethImage },
];

const categories = [
  { name: "DJ", image: dj },
  { name: "Guitar", image: guitar },
  { name: "Piano", image: piano },
  { name: "OrientalInstruments", image: oriental },
  { name: "Ensemble", image: ensemble },
  { name: "Percussion", image: percussion },
];

export default function Home() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const response = await getProduits();
        setFeaturedProducts(response.data.slice(0, 4));
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((currentIndex) => (currentIndex + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleProductClick = (productId) => {
    navigate(`/produit/${productId}`);
  };

  const userId = localStorage.getItem("userId");

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <img
          src={images[currentIndex]}
          alt="Hero"
          className="hero-background-image"
        />
        <Container>
          <div className="hero-content text-center text-white">
            <h1 className="hero-title">MusicShop</h1>
            <p className="hero-subtitle">
              Your one-stop shop for all your musical needs.
              <br />
              Quality instruments at affordable prices.
            </p>
          </div>
        </Container>
      </section>

      {/* Brand Section */}
      <section className="brand-section py-5">
        <div className="brand-grid">
          {brandImages.map((brand, index) => (
            <Link
              to={`/products?brand=${encodeURIComponent(brand.name)}`}
              className="brand-item"
              key={index}
            >
              <img src={brand.image} alt={brand.name} />
            </Link>
          ))}
        </div>
      </section>

      {/* Category Section */}
      <section className="category-section py-5">
        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              to={`/products?category=${encodeURIComponent(category.name)}`}
              className="category-item"
              key={index}
            >
              <img src={category.image} alt={category.name} />
              <h3>{category.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="featured-products-section py-5">
        <div className="musical-notes-overlay"></div>
        <Container>
          <h2 className="text-center mb-5 display-5 fw-bold text-white position-relative">
            Featured Instruments
            <br></br>
             <div className="music-icon">
              <i className="bi bi-music-note-beamed"></i>
            </div>
          </h2>

          {isLoading ? (
            <div className="text-center py-5">
              <div
                className="spinner-border text-primary"
                style={{ width: "3rem", height: "3rem" }}
                role="status"
              >
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-white">Loading instruments...</p>
            </div>
          ) : (
            <Row xs={1} md={2} lg={4} className="g-4">
              {featuredProducts.map((product) => (
                <Col key={product._id}>
                  <div
                    className="card h-100 musical-product-card"
                    onClick={() => handleProductClick(product._id)}
                  >
                    <div className="position-relative">
                      <div className="ratio ratio-1x1">
                        <img
                          src={product.image}
                          alt={product.nom}
                          className="card-img-top p-3 object-fit-contain"
                        />
                      </div>
                      {product.stock <= 0 && (
                        <div
                          className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
                          style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
                        >
                          <span className="text-white fw-bold fs-4">
                            OUT OF STOCK
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="card-body d-flex flex-column">
                      <h3
                        className="card-title h5 text-truncate"
                        title={product.nom}
                      >
                        {product.nom}
                      </h3>
                      <div className="mt-auto">
                        <p className="price h5 mb-3">
                          <span
                            className={
                              product.stock > 0
                                ? "text-success"
                                : "text-secondary"
                            }
                          >
                            {product.prix} €
                          </span>
                          {product.promotion > 0 && (
                            <small className="text-danger ms-2">
                              <del>
                                {Math.round(
                                  product.prix / (1 - product.promotion / 100)
                                )}{" "}
                                €
                              </del>
                              <span className="badge bg-danger ms-2">
                                -{product.promotion}%
                              </span>
                            </small>
                          )}
                        </p>

                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <span
                            className={`badge ${
                              product.stock > 0 ? "bg-success" : "bg-danger"
                            }`}
                          >
                            {product.stock > 0
                              ? `${product.stock} in stock`
                              : "Out of stock"}
                          </span>
                          {product.rating && (
                            <div className="text-warning">
                              {[...Array(5)].map((_, i) => (
                                <i
                                  key={i}
                                  className={`bi ${
                                    i < Math.floor(product.rating)
                                      ? "bi-star-fill"
                                      : "bi-star"
                                  }`}
                                ></i>
                              ))}
                            </div>
                          )}
                        </div>

                        {product.stock > 0 ? (
                          <button
                            className="btn btn-primary w-100 add-to-cart-btn"
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (!userId) {
                                alert("Please log in to add products to cart.");
                                return;
                              }
                              try {
                                await ajouterAuPanier({
                                  produitId: product._id,
                                  userId,
                                });

                                const cart = JSON.parse(
                                  localStorage.getItem("cart") || "[]"
                                );
                                const existingProductIndex = cart.findIndex(
                                  (item) => item._id === product._id
                                );
                                if (existingProductIndex !== -1) {
                                  cart[existingProductIndex].quantity =
                                    (cart[existingProductIndex].quantity || 1) +
                                    1;
                                } else {
                                  cart.push({ ...product, quantity: 1 });
                                }
                                localStorage.setItem(
                                  "cart",
                                  JSON.stringify(cart)
                                );

                                // Visual feedback
                                e.target.innerHTML =
                                  '<i class="bi bi-check-circle-fill"></i> Added!';
                                setTimeout(() => {
                                  e.target.innerHTML = "Add to Cart";
                                }, 2000);
                              } catch (error) {
                                console.error(
                                  "Failed to add product to cart:",
                                  error
                                );
                                const errorMessage =
                                  error.response?.data?.message ||
                                  "Failed to add product to cart. Please try again.";
                                alert(errorMessage);
                              }
                            }}
                          >
                            Add to Cart
                          </button>
                        ) : (
                          <button
                            className="btn btn-outline-secondary w-100"
                            disabled
                          >
                            <i className="bi bi-exclamation-circle"></i>  Can't Add to Cart
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>

      {/* Our Promotions Section */}
      <section className="promotions-section py-5">
        <Container>
          <div className="text-center mb-5">
            <h2 className="display-4 fw-bold mb-3 text-white">
              Our Promotions
              <br></br>
              <div className="music-icon">
                <i className="bi bi-stars"></i>
              </div>
            </h2>
            <p
              className="lead text-white mx-auto"
              style={{ maxWidth: "600px" }}
            >
              Unlock special discounts on instruments and gear to fuel your
              musical journey.
            </p>
          </div>

          <Row className="g-4 justify-content-center">
            <Col lg={4} md={6}>
              <div className="promo-card musical-promo-1 h-100 p-4 p-lg-5 text-center">
                <div className="promo-icon mb-4">
                  <i className="bi bi-boombox fs-1"></i>{" "}
                  {/* Changed to boombox for DJ gear */}
                </div>
                <h3 className="h4 fw-bold mb-3">DJ Gear Sale</h3>
                <p className="mb-4">
                  20% off all DJ equipment. Spin your dreams!
                </p>
                <Link to="/products" className="btn btn-outline-light">
                  Shop Now <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
            </Col>

            <Col lg={4} md={6}>
              <div className="promo-card musical-promo-2 h-100 p-4 p-lg-5 text-center">
                <div className="promo-icon mb-4">
                  <i className="bi bi-music-note-beamed fs-1"></i>{" "}
                  {/* Musical note for guitar */}
                </div>
                <h3 className="h4 fw-bold mb-3">Guitar Special</h3>
                <p className="mb-4">Buy 1 guitar, get accessories free!</p>
                <Link to="/products" className="btn btn-outline-light">
                  Shop Now <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
            </Col>

            <Col lg={4} md={6}>
              <div className="promo-card musical-promo-3 h-100 p-4 p-lg-5 text-center">
                <div className="promo-icon mb-4">
                  <i className="bi bi-keyboard fs-1"></i>{" "}
                  {/* Keyboard icon for piano */}
                </div>
                <h3 className="h4 fw-bold mb-3">Keyboard Bundle</h3>
                <p className="mb-4">15% off keyboard bundles with stand</p>
                <Link to="/products" className="btn btn-outline-light">
                  Shop Now <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
}
