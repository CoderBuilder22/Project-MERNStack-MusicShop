import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getProduits, getProductsByCategory, ajouterAuPanier } from "../../api/api";
import "./Produits.css";

export default function Produits() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchFilteredProducts = async () => {
      setIsLoading(true);
      const params = new URLSearchParams(location.search);
      const brand = params.get("brand");
      const category = params.get("category");
      const search = params.get("search");

      if (location.state && location.state.searchResults) {
        setProducts(location.state.searchResults);
        setSelectedCategory("All");
        setIsLoading(false);
        return;
      }

      try {
        let response;
        if (search) {
          const all = await getProduits();
          const filtered = all.data.filter(
            (prod) =>
              prod.nom.toLowerCase().includes(search.toLowerCase()) ||
              prod.description.toLowerCase().includes(search.toLowerCase()) ||
              prod.brand.toLowerCase().includes(search.toLowerCase())
          );
          response = { data: filtered };
          setSelectedCategory("All");
        } else if (brand) {
          const all = await getProduits();
          response = {
            data: all.data.filter(
              (prod) => prod.brand.toLowerCase() === brand.toLowerCase()
            ),
          };
          setSelectedCategory("All");
        } else if (category) {
          try {
            response = await getProductsByCategory(category);
            setSelectedCategory(category);
          } catch (error) {
            if (
              error.message === "Aucun produit trouvé dans cette catégorie" ||
              (error.status === 404 && error.message)
            ) {
              setProducts([]);
              setSelectedCategory(category);
              setIsLoading(false);
              return;
            } else {
              throw error;
            }
          }
        } else {
          response = await getProduits();
          setSelectedCategory("All");
        }

        setProducts(response.data);
      } catch (error) {
        console.error("Error fetching filtered products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFilteredProducts();
  }, [location.search, location.state]);

  const handleProductClick = (productId) => {
    navigate(`/produit/${productId}`);
  };

  const userId = localStorage.getItem("userId");

  const handleAddToCart = async (e, product) => {
    e.stopPropagation();
    try {
      if (!userId) {
        alert("Please log in to add products to cart.");
        return;
      }
      
      await ajouterAuPanier({
        produitId: product._id,
        userId,
      });

      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const existingProductIndex = cart.findIndex(
        (item) => item._id === product._id
      );
      
      if (existingProductIndex !== -1) {
        cart[existingProductIndex].quantity = (cart[existingProductIndex].quantity || 1) + 1;
      } else {
        cart.push({ ...product, quantity: 1 });
      }
      
      localStorage.setItem("cart", JSON.stringify(cart));
      
      // Visual feedback
      const button = e.target;
      const originalText = button.innerHTML;
      button.innerHTML = '<i class="bi bi-check-circle-fill"></i> Added!';
      button.classList.add("btn-success");
      button.classList.remove("btn-primary");
      
      setTimeout(() => {
        button.innerHTML = originalText;
        button.classList.remove("btn-success");
        button.classList.add("btn-primary");
      }, 2000);
    } catch (error) {
      console.error("Failed to add product to cart:", error);
      alert(error.response?.data?.message || "Failed to add product to cart. Please try again.");
    }
  };

  return (
    <div className="produits-container container py-4">
      <div className="produits-header mb-4">
        <h1 className="display-5 fw-bold text-center mb-4">Our Products</h1>
        <div className="row justify-content-between align-items-center">
          <div className="col-md-6 mb-3 mb-md-0">
            <select
              className="form-select form-select-lg"
              value={selectedCategory}
              onChange={async (e) => {
                const category = e.target.value;
                setSelectedCategory(category);
                setIsLoading(true);
                try {
                  const response =
                    category === "All"
                      ? await getProduits()
                      : await getProductsByCategory(category);
                  setProducts(response.data);
                } catch (error) {
                  if (
                    error.message === "Aucun produit trouvé dans cette catégorie" ||
                    (error.status === 404 && error.message)
                  ) {
                    setProducts([]);
                  } else {
                    console.error("Error filtering by category:", error);
                  }
                } finally {
                  setIsLoading(false);
                }
              }}
            >
              <option value="All">All Categories</option>
              <option value="Guitar">Guitar</option>
              <option value="Piano">Piano</option>
              <option value="OrientalInstruments">Oriental Instruments</option>
              <option value="Ensemble">Ensemble</option>
              <option value="DJ">DJ</option>
              <option value="Percussion">Percussion</option>
            </select>
          </div>
          <div className="col-md-6 text-md-end">
            <span className="badge bg-info fs-6">
              Showing {products.length} products
            </span>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" style={{width: '3rem', height: '3rem'}} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="alert alert-info text-center py-4">
          <i className="bi bi-exclamation-circle-fill me-2"></i>
          No products found matching your criteria
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
          {products.map((product) => (
            <div className="col" key={product._id}>
              <div 
                className="card h-100 product-card shadow-sm"
                onClick={() => handleProductClick(product._id)}
              >
                <div className="product-image-container position-relative">
                  {product.image ? (
                    <img
                      src={product.image}
                      className="card-img-top p-3"
                      alt={product.nom}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/placeholder-product.jpg";
                      }}
                    />
                  ) : (
                    <div className="image-placeholder d-flex align-items-center justify-content-center">
                      <i className="bi bi-image text-muted fs-1"></i>
                    </div>
                  )}
                  <span className={`badge position-absolute top-0 start-0 m-2 ${product.stock === 0 ? "bg-danger" : "bg-success"}`}>
                    {product.stock === 0 ? "Out of stock" : "In stock"}
                  </span>
                  {product.promotion > 0 && (
                    <span className="badge bg-warning text-dark position-absolute top-0 end-0 m-2">
                      Sale: {product.promotion}% off
                    </span>
                  )}
                </div>
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title text-truncate" title={product.nom}>
                    {product.nom}
                  </h5>
                  <p className="card-text text-muted small mb-2">{product.brand}</p>
                  <p className="card-text small text-truncate-2 mb-3" title={product.description}>
                    {product.description}
                  </p>
                  <div className="mt-auto">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="price fw-bold fs-5">
                        {product.prix} €
                        {product.promotion > 0 && (
                          <small className="text-danger ms-2">
                            <del>{Math.round(product.prix / (1 - product.promotion / 100))} €</del>
                          </small>
                        )}
                      </span>
                      <span className="text-muted small">Qty: {product.stock}</span>
                    </div>
                    {product.stock > 0 ? (
                      <button
                        className="btn btn-primary w-100 add-to-cart-btn"
                        onClick={(e) => handleAddToCart(e, product)}
                      >
                        <i className="bi bi-cart-plus me-2"></i>Add to Cart
                      </button>
                    ) : (
                      <button className="btn btn-outline-secondary w-100" disabled>
                        <i className="bi bi-exclamation-circle me-2"></i>Can't add to cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}