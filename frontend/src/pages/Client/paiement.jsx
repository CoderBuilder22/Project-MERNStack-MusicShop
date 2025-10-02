import React, { useState } from 'react';
import { Container, Form, Button, Alert, Card, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { effectuerPaiement, creerCommande, clearPanier } from '../../api/api';
import './paiement.css';
import { FaCreditCard, FaPaypal, FaLock } from 'react-icons/fa';

const Paiement = () => {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Get userId and address from localStorage or other source
      const utilisateurId = localStorage.getItem('userId');
      const adresseLivraison = localStorage.getItem('adresseLivraison') || "Default Address";

      if (!utilisateurId) {
        setError('User ID not found');
        setLoading(false);
        return;
      }

      // Create a new Commande before payment
      // Map frontend payment method to backend expected values
      let backendPaymentMethod = paymentMethod;
      if (paymentMethod === 'card') {
        backendPaymentMethod = 'carte';
      }
      const createResponse = await creerCommande({
        utilisateurId,
        adresseLivraison,
        methodePaiement: backendPaymentMethod,
      });

      const commandeId = createResponse.data.commandeId;
      if (!commandeId) {
        setError('Failed to create order');
        setLoading(false);
        return;
      }

      localStorage.setItem('commandeId', commandeId);

      const paymentData = {
        methodePaiement: paymentMethod,
      };

      const response = await effectuerPaiement(commandeId, paymentData);

      if (response.data.message === "Paiement effectué avec succès") {
        // Clear cart on backend and localStorage after successful payment
        const utilisateurId = localStorage.getItem('userId');
        if (utilisateurId) {
          await clearPanier({ userId: utilisateurId });
        }
        localStorage.removeItem('cart');
        navigate(`/client/order/${commandeId}`);
      } else {
        setError('Failed to process payment');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred during payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-container">
      <Container>
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <Card className="payment-card">
              <Card.Header>
                <h2 className="text-center mb-0">
                  Secure Payment
                </h2>
              </Card.Header>
              <Card.Body>
                {error && <Alert variant="danger">{error}</Alert>}
                
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-4">
                    <Form.Label>Payment Method</Form.Label>
                    <div className="d-flex gap-3 mb-3">
                      <Button
                        variant={paymentMethod === 'card' ? 'primary' : 'outline-primary'}
                        onClick={() => setPaymentMethod('card')}
                        className="flex-grow-1 d-flex align-items-center justify-content-center gap-2"
                        type="button"
                      >
                        <FaCreditCard /> Credit Card
                      </Button>
                      <Button
                        variant={paymentMethod === 'paypal' ? 'primary' : 'outline-primary'}
                        onClick={() => setPaymentMethod('paypal')}
                        className="flex-grow-1 d-flex align-items-center justify-content-center gap-2"
                        type="button"
                      >
                        <FaPaypal /> PayPal
                      </Button>
                    </div>
                  </Form.Group>

                  {paymentMethod === 'card' && (
                    <div className="card-details">
                      <Form.Group className="mb-3">
                        <Form.Label>Cardholder Name</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="FIRST LAST"
                          value={name}
                          onChange={(e) => setName(e.target.value.toUpperCase())}
                          required
                          className="form-control-lg"
                        />
                      </Form.Group>

                      <Form.Group className="mb-3 position-relative">
                        <Form.Label>Card Number</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          value={cardNumber}
                          onChange={(e) => {
                            const input = e.target.value.replace(/\D/g, '');
                            const formatted = input.replace(/(\d{4})/g, '$1 ').trim();
                            if (formatted.length <= 19) {
                              setCardNumber(formatted);
                            }
                          }}
                          required
                          className="form-control-lg"
                        />
                        <div className="card-type-indicator">
                          <FaCreditCard />
                        </div>
                      </Form.Group>

                      <Row>
                        <Col md={8}>
                          <Form.Group className="mb-3">
                            <Form.Label>Expiration Date</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="MM/YY"
                              value={expiryDate}
                              onChange={(e) => {
                                const input = e.target.value.replace(/\D/g, '');
                                if (input.length <= 4) {
                                  let formatted = input;
                                  if (input.length >= 2) {
                                    formatted = input.slice(0, 2) + '/' + input.slice(2);
                                  }
                                  setExpiryDate(formatted);
                                }
                              }}
                              maxLength="5"
                              required
                              className="form-control-lg"
                            />
                          </Form.Group>
                        </Col>
                        <Col md={4}>
                          <Form.Group className="mb-3">
                            <Form.Label>Security Code</Form.Label>
                            <Form.Control
                              type="password"
                              placeholder="123"
                              value={cvv}
                              onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                              maxLength="3"
                              required
                              className="form-control-lg"
                              aria-label="Code de sécurité à 3 chiffres au dos de votre carte"
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                    </div>
                  )}

                  {paymentMethod === 'paypal' && (
                    <div className="text-center py-4">
                      <FaPaypal size={50} className="text-primary mb-3" />
                      <p className="mb-0">
                        You will be redirected to PayPal to complete your payment securely.
                      </p>
                    </div>
                  )}

                  <div className="d-grid gap-2 mt-4">
                    <Button 
                      type="submit" 
                      disabled={loading}
                      className="payment-button"
                    >
                      {loading ? 'Processing...' : 'Proceed to Payment'}
                    </Button>
                  </div>

                  
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Paiement;
