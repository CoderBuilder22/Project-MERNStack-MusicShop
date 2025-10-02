import React, { useState } from "react";
import { Form, Button, Container, Alert } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../../api/api";
import "./auth.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await loginUser({
        email: email.trim(),
        MotDePasse: motDePasse,
      });

      console.log("Login response:", response);

      if (!response) {
        throw new Error("No response from server");
      }

      if (response.success || response.data?.success) {
        const userData = response.user || response.data?.user;
        localStorage.setItem("userId", response.user._id);

        if (!userData) {
          throw new Error("User data missing in response");
        }

        localStorage.setItem("currentUser", JSON.stringify(userData));

        // Force refresh and redirect
        window.location.href = userData.role === "admin" ? "/admin" : "/";
        return;
      }

      const errorData = response.error || response.data?.error;
      const errorMessage = response.message || response.data?.message;

      switch (errorData) {
        case "USER_NOT_FOUND":
          setError("Account not found. Please check your email");
          break;
        case "INVALID_CREDENTIALS":
          setError("Incorrect password. Please try again");
          break;
        default:
          setError(errorMessage || "Login failed. Please try again");
      }
    } catch (err) {
      console.error("Login error:", err);
      const serverError = err.response?.data?.message;
      setError(serverError || err.message || "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Login</h2>
        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleLogin} className="auth-form">
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="Enter password"
              required
            />
          </Form.Group>

          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </Button>

          <div className="register-link mt-3">
            Don't have an account? <Link to="/register">Register now</Link>
          </div>
          <Button
            variant="link"
            className="btn-link"
            onClick={() => navigate("/password-reset")}
          >
            Forgot Password?
          </Button>
        </Form>
      </div>
    </Container>
  );
};

export default Login;
