import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { updatePassword } from "../../api/api"; // API call to backend
import { Form, Button, Container, Alert } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import "./auth.css";

const UpdatePassword = () => {
  const { userId } = useParams(); // Extract userId from the URL
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);
    try {
      const response = await updatePassword(userId, newPassword); // API call to update password
      setMessage(response.message || "Password updated successfully.");
      setError("");
    } catch (err) {
      setError("Error updating password. Try again.");
      setMessage("");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title mb-3">Reset Password</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        {message && <Alert variant="success">{message}</Alert>}

        <Form onSubmit={handleUpdatePassword} className="auth-form">
          <Form.Group controlId="formNewPassword" className="mb-3">
            <Form.Label>New Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Button
            variant="primary"
            type="submit"
            className="w-100"
            disabled={isLoading}
          >
            {isLoading ? "Updating..." : "Update Password"}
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

export default UpdatePassword;
