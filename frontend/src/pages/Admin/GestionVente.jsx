import React, { useState, useEffect } from 'react';
import { getCommandes } from '../../api/api';

const GestionVente = () => {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCommandes = async () => {
      try {
        setLoading(true);
        const response = await getCommandes();
        // The backend returns the array directly, not nested in data
        setCommandes(response.data || response); // Handle both cases
      } catch (error) {
        console.error('Error retrieving commandes:', error);
        setError('Failed to load commandes. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchCommandes();
  }, []);

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading commandes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">
          <h4>Error</h4>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (commandes.length === 0) {
    return (
      <div className="container mt-5">
        <h1 className="mb-4">Gestion des Ventes</h1>
        <div className="alert alert-info">No commandes found</div>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h1 className="mb-4">Sales Management</h1>
      <p className="text-muted mb-4">Liste of Commandes</p>

      <table className="table table-striped table-bordered">
        <thead>
          <tr>
            <th>Client First Name</th>
            <th>Client Email</th>
            <th>Quantite</th>
            <th>Commande Date</th>
          </tr>
        </thead>
        <tbody>
          {commandes.map((commande, index) => (
            <tr key={commande?._id || index}>
              <td>{commande?.utilisateur?.Nom  || 'N/A'}</td>
              <td>{commande?.utilisateur?.Email || 'N/A'}</td>
              <td>{commande?.quantite || 'N/A'}</td>
              <td>{commande?.dateCommande ? new Date(commande.dateCommande).toLocaleDateString() : 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default GestionVente;