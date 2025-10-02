import { useState, useEffect } from "react";
import {
  ajouterArticle,
  modifierArticle,
  supprimerArticle,
  getProduits,
  getCategories,
} from "../../api/api";
import React from "react";

const GestionArticle = () => {
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newStock, setNewStock] = useState(0);
  const [newImageFile, setNewImageFile] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    const fetchProductsAndCategories = async () => {
      setIsLoading(true);
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          getProduits(),
          getCategories()
        ]);
        setProducts(productsResponse.data);
        setCategories(categoriesResponse.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProductsAndCategories();
  }, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();

    console.log("handleAddProduct called with editingId:", editingId);

    const formData = new FormData();
    formData.append("nom", newName);
    formData.append("prix", newPrice);
    formData.append("description", newDesc);
    formData.append("categorie", newCategory);
    formData.append("brand", newBrand);
    formData.append("stock", newStock);
    if (newImageFile) {
      formData.append("image", newImageFile);
    }
    try {
      if (editingId) {
        if (!editingId) {
          console.error(
            "Editing ID is null or undefined. Cannot update product."
          );
          return;
        }
        const response = await modifierArticle(editingId, formData);
        setProducts(
          products.map((product) =>
            product._id === editingId ? response.produit : product
          )
        );
        setEditingId(null);
      } else {
        const response = await ajouterArticle(formData);
        setProducts([...products, response.data]);
      }

      resetForm();
    } catch (error) {
      console.error("Error performing product operation:", error);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setNewName(product.nom);
    setNewPrice(product.prix);
    setNewDesc(product.description);
    setNewCategory(product.categorie);
    setNewBrand(product.brand);
    setNewStock(product.stock);
    setImagePreview(product.image);
    setNewImageFile(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await supprimerArticle(id);
        setProducts(products.filter((product) => product._id !== id));
        if (editingId === id) {
          resetForm();
          setEditingId(null);
        }
      } catch (error) {
        console.error("Error deleting product:", error);
      }
    }
  };

  const resetForm = () => {
    setNewName("");
    setNewPrice("");
    setNewDesc("");
    setNewCategory("");
    setNewBrand("");
    setNewStock(0);
    setNewImageFile(null);
    setImagePreview("");
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = "";
  };

  const cancelEdit = () => {
    resetForm();
    setEditingId(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="container mt-5 product-management-form">
      <h1 className="mb-4">Product Management</h1>

      <form
        onSubmit={handleAddProduct}
        className="row g-3 mb-5"
        encType="multipart/form-data"
      >
        <div className="col-md-6">
          <input
            type="text"
            className="form-control"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Name"
            required
          />
        </div>
        <div className="col-md-6">
          <input
            type="number"
            className="form-control"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="Price"
            required
          />
        </div>
        <div className="col-md-12">
          <input
            type="text"
            className="form-control"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Description"
            required
          />
        </div>
        <div className="col-md-6">
          <select
            className="form-control"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            required
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category._id || category.id || category.nom} value={category.nom || category.name}>
                {category.nom || category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-6">
          <select
            className="form-control"
            value={newBrand}
            onChange={(e) => setNewBrand(e.target.value)}
            required
          >
            <option value="">Select a brand</option>
            <option value="Yamaha">Yamaha</option>
            <option value="Roland">Roland</option>
            <option value="Korg">Korg</option>
            <option value="Casio">Casio</option>
            <option value="Fender">Fender</option>
            <option value="Gibson">Gibson</option>
            <option value="Ibanez">Ibanez</option>
            <option value="Bose">Bose</option>
            <option value="Sennheiser">Sennheiser</option>
            <option value="Shure">Shure</option>
          </select>
        </div>
        <div className="col-md-6">
          <input
            type="number"
            className="form-control"
            value={newStock}
            onChange={(e) => setNewStock(e.target.value)}
            placeholder="Stock"
            required
          />
        </div>
        <div className="col-md-6">
          <input
            type="file"
            className="form-control"
            onChange={handleImageChange}
            accept="image/*"
            required={!editingId}
          />
          {imagePreview && (
            <div className="mt-2">
              <img
                src={imagePreview}
                alt="Preview"
                style={{ width: "100px", height: "100px", objectFit: "cover" }}
                className="img-thumbnail"
              />
            </div>
          )}
        </div>
        <div className="col-12">
          <button type="submit" className="btn btn-primary me-2">
            {editingId ? "Update" : "Add"} Product
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={cancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2 className="mb-3">Product List</h2>
      {isLoading ? (
        <div className="text-center">Loading...</div>
      ) : (
        <div className="product-management-table">
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.nom}
                          className="product-image"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/placeholder-product.jpg";
                          }}
                        />
                      ) : (
                        <div className="empty-image">No Image</div>
                      )}
                    </td>
                    <td>
                      <strong>{product.nom}</strong>
                    </td>
                    <td>{product.prix} €</td>
                    <td>{product.categorie}</td>
                    <td>{product.brand}</td>
                    <td>{product.stock}</td>
                    <td>
                      <span
                        className={`badge ${
                          product.stock === 0 ? "bg-danger" : "bg-success"
                        }`}
                      >
                        {product.stock === 0 ? "out of stock" : "in stock"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn btn-sm btn-warning"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(product._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionArticle;