import React, { useState } from "react";
import { passwordReset } from "../../api/api"; // API call to backend
import { Form, Button, Container, Row, Col, Alert } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import "./auth.css";

const PasswordReset = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);
    try {
      const response = await passwordReset(email); // API call to send reset email
      setMessage(response.message || "Reset link sent. Please check your email.");
      setError("");
    } catch (err) {
      console.error("Error in handlePasswordReset:", err); // Log the error
      setError("Error sending reset link. Try again.");
      setMessage("");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title mb-3">Password Reset</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        {message && <Alert variant="success">{message}</Alert>}

        <Form onSubmit={handlePasswordReset} className="auth-form">
          <Form.Group controlId="formEmail" className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Button
            variant="primary"
            type="submit"
            className="w-100"
            disabled={isLoading}
          >
            {isLoading ? "Sending..." : "Reset Password"}
          </Button>
        </Form>

        <div className="mt-3">
          <Link to="/login">Back to Login</Link>
        </div>
        <div className="mt-2">
          Don't have an account? <Link to="/register">Register now</Link>
        </div>
      </div>
    </Container>
  );
};

export default PasswordReset;
