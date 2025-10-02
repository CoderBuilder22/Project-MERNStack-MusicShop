import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProduitById, ajouterAuPanier } from "../../api/api";
import "./Produits.css";

const ProduitDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produit, setProduit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduit = async () => {
      try {
        setLoading(true);
        const response = await getProduitById(id);
        setProduit(response.data);
      } catch (err) {
        setError("Error while fetching product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduit();
  }, [id]);

  const handleAddToCart = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Please log in to add products to cart.");
      navigate("/login");
      return;
    }

    try {
      await ajouterAuPanier({
        produitId: produit._id,
        userId,
        quantity: quantity
      });

      // Update local storage cart
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const existingProductIndex = cart.findIndex(
        (item) => item._id === produit._id
      );
      
      if (existingProductIndex !== -1) {
        cart[existingProductIndex].quantity = (cart[existingProductIndex].quantity || 0) + quantity;
      } else {
        cart.push({ ...produit, quantity });
      }
      
      localStorage.setItem("cart", JSON.stringify(cart));
      
      alert(`${quantity} ${produit.nom} added to cart successfully!`);
    } catch (error) {
      console.error("Failed to add product to cart:", error);
      alert(error.response?.data?.message || "Failed to add product to cart. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" style={{width: '3rem', height: '3rem'}} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading product details...</p>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger mt-4 text-center">{error}</div>;
  }

  if (!produit) {
    return <div className="alert alert-warning mt-4 text-center">Product not found.</div>;
  }

  return (
    <div className="produit-details container my-5">
      <div className="row g-4">
        <div className="col-md-6">
          <div className="product-image-container bg-light p-4 rounded-3 shadow-sm">
            {produit.image ? (
              <img
                src={produit.image}
                alt={produit.nom}
                className="img-fluid rounded-3"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/placeholder-product.jpg";
                }}
              />
            ) : (
              <div className="image-placeholder d-flex align-items-center justify-content-center h-100">
                <i className="bi bi-image text-muted fs-1"></i>
              </div>
            )}
          </div>
        </div>
        <div className="col-md-6">
          <div className="product-info">
            <h1 className="display-5 fw-bold mb-3">{produit.nom}</h1>
            <div className="d-flex align-items-center mb-3">
              <span className="badge bg-primary me-2">{produit.categorie}</span>
              <span className="badge bg-secondary">{produit.brand}</span>
            </div>
            
            <div className="price-section mb-4">
              {produit.promotion > 0 ? (
                <>
                  <span className="text-danger fs-3 fw-bold me-2">
                    {Math.round(produit.prix * (1 - produit.promotion / 100))} €
                  </span>
                  <span className="text-decoration-line-through text-muted fs-5">
                    {produit.prix} €
                  </span>
                  <span className="badge bg-danger ms-2">
                    Save {produit.promotion}%
                  </span>
                </>
              ) : (
                <span className="fs-3 fw-bold">{produit.prix} €</span>
              )}
            </div>

            <div className="stock-status mb-4">
              {produit.stock > 0 ? (
                <span className="text-success">
                  <i className="bi bi-check-circle-fill me-2"></i>
                  In stock ({produit.stock} available)
                </span>
              ) : (
                <span className="text-danger">
                  <i className="bi bi-x-circle-fill me-2"></i>
                  Out of stock
                </span>
              )}
            </div>

            <div className="description mb-4">
              <h5 className="mb-2">Description</h5>
              <p className="text-muted">{produit.description}</p>
            </div>

            {produit.stock > 0 && (
              <div className="add-to-cart-section mb-4">
                <div className="input-group mb-3" style={{maxWidth: '200px'}}>
                  <button 
                    className="btn btn-outline-secondary" 
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <i className="bi bi-dash"></i>
                  </button>
                  <input 
                    type="number" 
                    className="form-control text-center" 
                    value={quantity}
                    min="1"
                    max={produit.stock}
                    onChange={(e) => {
                      const value = Math.min(Math.max(1, parseInt(e.target.value) || 1), produit.stock);
                      setQuantity(value);
                    }}
                  />
                  <button 
                    className="btn btn-outline-secondary" 
                    type="button"
                    onClick={() => setQuantity(Math.min(produit.stock, quantity + 1))}
                  >
                    <i className="bi bi-plus"></i>
                  </button>
                </div>
                <button 
                  className="btn btn-primary btn-lg w-100 py-3"
                  onClick={handleAddToCart}
                >
                  <i className="bi bi-cart-plus-fill me-2"></i>
                  Add to Cart
                </button>
              </div>
            )}

            {produit.stock <= 0 && (
              <div className="alert alert-warning">
                <i className="bi bi-info-circle-fill me-2"></i>
                This product is currently out of stock. Check back later!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProduitDetails;