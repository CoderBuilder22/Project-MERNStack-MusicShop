import React, { useEffect, useState } from "react";
import { getUsers, supprimerClient } from "../../api/api";
import "./admin.css";
import { Table, Button, Modal } from "react-bootstrap";

const GestionClient = () => {
  const [clients, setClients] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const data = await getUsers();
        const filteredClients = data.filter((user) => user.role === "user");
        setClients(filteredClients);
      } catch (error) {
        console.error("Error retrieving clients:", error);
      }
    };
    fetchClients();
  }, []);

  const confirmDelete = (client) => {
    setClientToDelete(client);
    setShowDeleteModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await supprimerClient(id);
      setClients((prev) => prev.filter((client) => client._id !== id));
      setShowDeleteModal(false);
    } catch (error) {
      console.error("Error deleting client:", error);
    }
  };

  return (
    <div className="container mt-5">
      <h1 className="mb-4">Client Management</h1>
      <p className="text-muted mb-4">List of Clients</p>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client._id}>
              <td>{client.Nom} {client.Prenom}</td>
              <td>{client.Email}</td>
              <td>{client.Telephone}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Ban</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to Ban {clientToDelete?.Nom} {clientToDelete?.Prenom}?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => handleDelete(clientToDelete?._id)}
          >
            Confirm Ban
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default GestionClient;
