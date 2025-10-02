import React, { useState, useEffect } from "react";
import {
  Button,
  Modal,
  Form,
  Table,
  Alert,
  Spinner,
  Badge,
  InputGroup,
  Container,
  Row,
  Col,
  Card,
} from "react-bootstrap";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../api/api";
import { PencilSquare, Trash, PlusCircle, Search } from "react-bootstrap-icons";
import "./admin.css";

const GestionCategory = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [currentCategory, setCurrentCategory] = useState({
    id: null,
    name: "",
  });
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch categories"
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleShowAdd = () => {
    setModalMode("add");
    setCurrentCategory({ id: null, name: "" });
    setFormError(null);
    setShowModal(true);
  };

  const handleShowEdit = (category) => {
    setModalMode("edit");
    setCurrentCategory({ id: category._id, name: category.name });
    setFormError(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleChange = (e) => {
    setCurrentCategory({ ...currentCategory, name: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentCategory.name.trim()) {
      setFormError("Category name is required");
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      if (modalMode === "add") {
        await createCategory({ name: currentCategory.name });
      } else {
        await updateCategory(currentCategory.id, {
          name: currentCategory.name,
        });
      }
      fetchCategories();
      setShowModal(false);
    } catch (err) {
      setFormError(
        err.response?.data?.message || err.message || "Failed to save category"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      window.confirm(
        "Are you sure you want to delete this category? This action cannot be undone."
      )
    ) {
      try {
        await deleteCategory(id);
        fetchCategories();
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to delete category"
        );
      }
    }
  };

  return (
    <Container className="admin-container py-4">
      <Card className="shadow-sm">
        <Card.Header className="bg-primary text-white">
          <Row className="align-items-center">
            <Col md={6}>
              <h2 className="mb-0">
                <Badge bg="light" text="primary" className="me-2">
                  {categories.length}
                </Badge>
                Category Management
              </h2>
            </Col>
            <Col md={6} className="text-md-end">
              <Button variant="light" onClick={handleShowAdd} className="me-2">
                <PlusCircle className="me-1" /> Add Category
              </Button>
            </Col>
          </Row>
        </Card.Header>

        <Card.Body>
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          

          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2">Loading categories...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table striped bordered hover className="mb-0">
                <thead className="table-dark">
                  <tr>
                    <th style={{ width: "70%" }}>Name</th>
                    <th style={{ width: "30%" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCategories.length === 0 ? (
                    <tr>
                      <td colSpan="2" className="text-center py-4">
                        {searchTerm
                          ? "No matching categories found"
                          : "No categories available"}
                      </td>
                    </tr>
                  ) : (
                    filteredCategories.map((category) => (
                      <tr key={category._id}>
                        <td className="align-middle">
                          <strong>{category.name}</strong>
                        </td>
                        <td className="align-middle">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleShowEdit(category)}
                            className="me-2"
                          >
                            <PencilSquare className="me-1" /> Edit
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(category._id)}
                          >
                            <Trash className="me-1" /> Delete
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header
          closeButton
          className={
            modalMode === "add"
              ? "bg-primary text-white"
              : "bg-warning text-dark"
          }
        >
          <Modal.Title>
            {modalMode === "add" ? "Add New Category" : "Edit Category"}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            <Form.Group controlId="categoryName" className="mb-3">
              <Form.Label>Category Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter category name"
                value={currentCategory.name}
                onChange={handleChange}
                autoFocus
                required
              />
              <Form.Text className="text-muted">
                Enter a unique name for the category
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={handleCloseModal}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant={modalMode === "add" ? "primary" : "warning"}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                    className="me-2"
                  />
                  {modalMode === "add" ? "Adding..." : "Saving..."}
                </>
              ) : modalMode === "add" ? (
                "Add Category"
              ) : (
                "Save Changes"
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default GestionCategory;
