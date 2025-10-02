import React, { useState, useEffect } from 'react';
import { getCurrentUser, logoutUser } from '../api/api';
import { Container, Card, Spinner, Alert, Button, ListGroup, Badge } from 'react-bootstrap';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await getCurrentUser();
        if (response.success && response.user) {
          setUser(response.user);
        } else {
          setError(response.message || 'Failed to fetch user data');
        }
      } catch (error) {
        console.error("Error:", error);
        setError(error.message || 'Please log in to view profile');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading profile...</span>
        </Spinner>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container className="mt-5">
        <Card>
          <Card.Header as="h2">Profile</Card.Header>
          <Card.Body>
            <Alert variant="danger">{error || 'No user data available'}</Alert>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Card>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <ListGroup variant="flush">
            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">First Name:</span>
              <span>{user.Prenom || 'Not specified'}</span>
            </ListGroup.Item>
            
            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">Last Name:</span>
              <span>{user.Nom || 'Not specified'}</span>
            </ListGroup.Item>
            
            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">Email:</span>
              <span>{user.Email || 'Not specified'}</span>
            </ListGroup.Item>

            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">Address:</span>
              <span>{user.Adresse || 'Not specified'}</span>
            </ListGroup.Item>

            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">Phone:</span>
              <span>{user.Telephone || 'Not specified'}</span>
            </ListGroup.Item>

            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">Role:</span>
              <Badge bg={user.role === 'admin' ? 'primary' : 'secondary'}>
                {user.role || 'Not specified'}
              </Badge>
            </ListGroup.Item>
          </ListGroup>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Profile;