import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { supprimerDuPanier, ajouterAuPanier, clearPanier } from '../../api/api';
import './panier.css';
import { FaTrash, FaShoppingBag, FaArrowLeft, FaPlus, FaMinus } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const Panier = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalAmount, setTotalAmount] = useState(0);
  const [isRemoving, setIsRemoving] = useState(false);

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchCartFromBackend = async () => {
      if (!userId) {
        const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartItems(savedCart);
        calculateTotal(savedCart);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:5000/api/users/panier/${userId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch cart from server');
        }
        const data = await response.json();

        const backendCartItems = data.produits.map(item => ({
          _id: item.produit._id,
          nom: item.produit.nom,
          prix: item.produit.prix,
          image: item.produit.image,
          categorie: item.produit.categorie,
          quantity: item.quantity,
        }));

        setCartItems(backendCartItems);
        localStorage.setItem('cart', JSON.stringify(backendCartItems));
        calculateTotal(backendCartItems);
      } catch (err) {
        setError('Failed to load cart from server, using local cart');
        const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartItems(savedCart);
        calculateTotal(savedCart);
      } finally {
        setLoading(false);
      }
    };

    fetchCartFromBackend();
  }, [userId]);

  const calculateTotal = (items) => {
    const total = items.reduce((sum, item) => sum + (item.prix * (item.quantity || 1)), 0);
    setTotalAmount(total);
  };

  const handleRemoveItem = async (productId) => {
    setIsRemoving(true);
    try {
      if (userId) {
        await supprimerDuPanier({ produitId: productId, userId });
      }
      const updatedCart = cartItems.filter(item => item._id !== productId);
      setCartItems(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      calculateTotal(updatedCart);

      setError('Item removed successfully');
      setTimeout(() => setError(''), 3000);
    } catch (err) {
      setError('Failed to remove item from cart');
      console.error(err);
    } finally {
      setIsRemoving(false);
    }
  };

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      if (userId) {
        const currentItem = cartItems.find(item => item._id === productId);
        const quantityDiff = newQuantity - (currentItem?.quantity || 0);
        
        if (quantityDiff > 0) {
          for (let i = 0; i < quantityDiff; i++) {
            await ajouterAuPanier({ produitId: productId, userId });
          }
        } else if (quantityDiff < 0) {
          await supprimerDuPanier({ produitId: productId, userId });
          for (let i = 0; i < newQuantity; i++) {
            await ajouterAuPanier({ produitId: productId, userId });
          }
        }
      }

      const updatedCart = cartItems.map(item =>
        item._id === productId ? { ...item, quantity: newQuantity } : item
      );

      setCartItems(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      calculateTotal(updatedCart);
    } catch (err) {
      setError('Failed to update quantity');
      console.error(err);
    }
  };

  const handleCheckout = () => {
    navigate('/paiement');
  };

  const clearCart = async () => {
    try {
      if (userId) {
        await clearPanier({ userId });
      }
      setCartItems([]);
      localStorage.setItem('cart', '[]');
      calculateTotal([]);
      setError('Cart cleared successfully');
      setTimeout(() => setError(''), 3000);
    } catch (err) {
      setError('Failed to clear cart');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <Container className="my-5">
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading your cart...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="my-5 panier-container">
      <Button 
        variant="outline-secondary" 
        onClick={() => navigate(-1)} 
        className="mb-3 back-button"
      >
        <FaArrowLeft className="me-2" />
        Back
      </Button>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0 d-flex align-items-center">
          <FaShoppingBag className="me-3" />
          Your Shopping Cart
          <Badge bg="secondary" className="ms-3">
            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
          </Badge>
        </h1>
        {cartItems.length > 0 && (
          <Button variant="outline-danger" onClick={clearCart} disabled={isRemoving}>
            {isRemoving ? 'Clearing...' : 'Clear Cart'}
          </Button>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Alert variant={error.includes('successfully') ? 'success' : 'danger'} dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      {cartItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="text-center p-5 empty-cart">
            <Card.Body>
              <div className="empty-cart-icon mb-4">
                <FaShoppingBag size={48} />
              </div>
              <h3>Your cart is empty</h3>
              <p className="text-muted mb-4">Looks like you haven't added anything to your cart yet</p>
              <Button 
                variant="primary" 
                onClick={() => navigate('/products')}
                className="px-4 py-2"
              >
                Continue Shopping
              </Button>
            </Card.Body>
          </Card>
        </motion.div>
      ) : (
        <Row>
          <Col lg={8}>
            <AnimatePresence>
              {cartItems.map((item) => (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="mb-3 cart-item">
                    <Card.Body>
                      <Row className="align-items-center">
                        <Col xs={3} md={2}>
                          <div className="cart-item-image-container">
                            <img
                              src={item.image}
                              alt={item.nom}
                              className="img-fluid rounded cart-item-image"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "/placeholder-product.jpg";
                              }}
                            />
                          </div>
                        </Col>
                        <Col xs={4} md={5}>
                          <h5 className="cart-item-title">{item.nom}</h5>
                          <p className="text-muted mb-1">{item.categorie}</p>
                          <p className="text-primary mb-0 fw-bold">DT{item.prix.toFixed(2)}</p>
                        </Col>
                        <Col xs={3} md={3}>
                          <div className="d-flex align-items-center quantity-controls">
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              className="quantity-btn"
                              onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              <FaMinus />
                            </Button>
                            <span className="mx-2 quantity-number">{item.quantity}</span>
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              className="quantity-btn"
                              onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                            >
                              <FaPlus />
                            </Button>
                          </div>
                        </Col>
                        <Col xs={2} md={2} className="text-end">
                          <Button
                            variant="danger"
                            size="sm"
                            className="remove-btn"
                            onClick={() => handleRemoveItem(item._id)}
                            disabled={isRemoving}
                          >
                            <FaTrash />
                          </Button>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </Col>
          <Col lg={4}>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="cart-summary">
                <Card.Body>
                  <h4 className="mb-4 summary-title">Order Summary</h4>
                  <div className="d-flex justify-content-between mb-3 summary-item">
                    <span>Subtotal ({cartItems.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                    <span>DT{totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-3 summary-item">
                    <span>Shipping</span>
                    <span className="text-success">Free</span>
                  </div>
                  <hr className="summary-divider" />
                  <div className="d-flex justify-content-between mb-4 total-item">
                    <strong>Total</strong>
                    <strong>DT{totalAmount.toFixed(2)}</strong>
                  </div>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-100 checkout-btn"
                    onClick={handleCheckout}
                  >
                    Proceed to Checkout
                  </Button>
                  <div className="text-center mt-3">
                    <small className="text-muted">or</small>
                    <Button 
                      variant="link" 
                      onClick={() => navigate('/products')}
                      className="continue-shopping-link"
                    >
                      Continue Shopping
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </motion.div>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default Panier;