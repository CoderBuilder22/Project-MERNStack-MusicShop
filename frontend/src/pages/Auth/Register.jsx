import React, { useState } from "react";
import { registerUser } from "../../api/api";
import { Form, Button, Container, Row, Col, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./auth.css";

const Register = () => {
  const [formData, setFormData] = useState({
    Nom: "",
    Prenom: "",
    Email: "",
    MotDePasse: "",
    Adresse: "",
    Telephone: "",
  });
  
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [apiSuccess, setApiSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
    setApiError("");
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.Nom.trim()) newErrors.Nom = "Last name is required";
    if (!formData.Prenom.trim()) newErrors.Prenom = "First name is required";
    if (!formData.Email.trim()) newErrors.Email = "Email is required";
    if (!formData.MotDePasse.trim()) newErrors.MotDePasse = "Password is required";
    if (!formData.Adresse.trim()) newErrors.Adresse = "Address is required";
    if (!formData.Telephone.trim()) newErrors.Telephone = "Phone number is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    setApiSuccess("");
    setErrors({});

    if (!validateForm()) {
      setApiError("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await registerUser(formData);
      
      setApiSuccess("Registration successful! Redirecting...");
      
      setTimeout(() => {
        navigate("/login", {
          state: { successMessage: "Registration successful! Please login." },
        });
      }, 1500);

    } catch (error) {
      console.error("Registration error:", error);
      
      // Handle backend validation errors
      if (error.missingFields) {
        const fieldErrors = {};
        Object.entries(error.missingFields).forEach(([field, message]) => {
          fieldErrors[field] = message;
        });
        setErrors(fieldErrors);
        setApiError("Please fill in all required fields");
      } 
      else if (error.field) {
        setErrors({ [error.field]: error.message });
        setApiError(error.message);
      }
      else {
        setApiError(error.message || "Registration failed. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Register</h2>

        {apiError && <Alert variant="danger">{apiError}</Alert>}
        {apiSuccess && <Alert variant="success">{apiSuccess}</Alert>}

        <Form onSubmit={handleSubmit} className="auth-form" noValidate>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Last Name</Form.Label>
                <Form.Control
                  type="text"
                  name="Nom"
                  value={formData.Nom}
                  onChange={handleChange}
                  isInvalid={!!errors.Nom}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  {errors.Nom}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>First Name</Form.Label>
                <Form.Control
                  type="text"
                  name="Prenom"
                  value={formData.Prenom}
                  onChange={handleChange}
                  isInvalid={!!errors.Prenom}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  {errors.Prenom}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              name="Email"
              value={formData.Email}
              onChange={handleChange}
              isInvalid={!!errors.Email}
              required
            />
            <Form.Control.Feedback type="invalid">
              {errors.Email}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              name="MotDePasse"
              value={formData.MotDePasse}
              onChange={handleChange}
              isInvalid={!!errors.MotDePasse}
              required
            />
            <Form.Control.Feedback type="invalid">
              {errors.MotDePasse}
            </Form.Control.Feedback>
            <Form.Text muted>
              Must contain: 8+ chars, uppercase, lowercase, number, special char
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Address</Form.Label>
            <Form.Control
              type="text"
              name="Adresse"
              value={formData.Adresse}
              onChange={handleChange}
              isInvalid={!!errors.Adresse}
              required
            />
            <Form.Control.Feedback type="invalid">
              {errors.Adresse}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Phone Number</Form.Label>
            <Form.Control
              type="text"
              name="Telephone"
              value={formData.Telephone}
              onChange={handleChange}
              isInvalid={!!errors.Telephone}
              required
            />
            <Form.Control.Feedback type="invalid">
              {errors.Telephone}
            </Form.Control.Feedback>
          </Form.Group>

          <div className="text-center">
            <Button
              variant="primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Registering..." : "Register"}
            </Button>
          </div>
        </Form>

        <div className="text-center mt-3">
          <p>
            Already have an account?{' '}
            <a href="/login" className="text-primary">
              Login here
            </a>
          </p>
        </div>
      </div>
    </Container>
  );
};

export default Register;