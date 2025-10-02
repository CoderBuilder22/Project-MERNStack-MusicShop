import React, { useEffect, useState } from 'react';
import { Container, Card, Button, ListGroup, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { getCommandeById } from '../../api/api';

const Commande = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [commande, setCommande] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCommande = async () => {
      try {
        const response = await getCommandeById(id);
        setCommande(response.data);
      } catch (err) {
        setError('Erreur lors de la récupération de la commande.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCommande();
    } else {
      setError('ID de commande manquant.');
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5 text-center">
        <p>{error}</p>
        <Button variant="primary" onClick={() => navigate('/')}>
          Retour à l'accueil
        </Button>
      </Container>
    );
  }

  return (
    <Container className="mt-5">
      <Card className="p-4">
        <Card.Body>
          <Card.Title>commande details</Card.Title>
          <ListGroup variant="flush">
            <ListGroup.Item><strong>User :</strong> {commande.utilisateur?.Nom} ({commande.utilisateur?.Email})</ListGroup.Item>
            <ListGroup.Item><strong>Commande Date:</strong> {new Date(commande.dateCommande).toLocaleString()}</ListGroup.Item>
            <ListGroup.Item><strong>Delivery address:</strong> {commande.adresseLivraison}</ListGroup.Item>
            <ListGroup.Item><strong>Payement Methode:</strong> {commande.methodePaiement}</ListGroup.Item>
            <ListGroup.Item><strong>Quantite:</strong> {commande.quantite}</ListGroup.Item>
            <ListGroup.Item><strong>Total:</strong> {commande.total} €</ListGroup.Item>
            <ListGroup.Item><strong>Statut:</strong> {commande.statut}</ListGroup.Item>
          </ListGroup>
          <Button className="mt-3" variant="primary" onClick={() => navigate('/')}>
            Retour à l'accueil
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Commande;
