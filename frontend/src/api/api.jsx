import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});



// Auth Endpoints
export const loginUser = async (credentials) => {
  try {
    const response = await API.post("/auth/login", credentials);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Login failed" };
  }
};

export const registerUser = async (userData) => {
  try {
    const response = await API.post("/auth/register", userData);
    return response.data;
  } catch (error) {
    console.error("Registration error:", error);
    throw error.response?.data || { message: error.message || "Registration failed" };
  }
};


export const getUsers = async () => {
  try {
    const response = await API.get("/auth/users");
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch users" };
  }
};

export const getCurrentUser = async () => {
  try {
    const userId = localStorage.getItem('userId');
    
    if (!userId) {
      throw { message: "No user found - please log in" };
    }

    const response = await API.post("/auth/current-user", { userId });
    return response.data;
  } catch (error) {
    console.error("Get current user error:", error);
    throw error.response?.data || { message: "Failed to fetch current user" };
  }
};

export const logoutUser = async () => {
  try {
    await API.post("/auth/logout");
  } catch (error) {
    console.error("Logout error:", error);
    throw error.response?.data || { message: "Logout failed" };
  }
};

export const passwordReset = async (email) => {
  try {
    const response = await API.post("/auth/password-reset", {
      email,
    });
    return response.data;
  } catch (error) {
    console.error("Error in passwordReset API call:", error); // Log the error
    throw error;
  }
};

export const updatePassword = async (userId, newPassword) => {
  try {
    const response = await API.post("/auth/update-password", {
      userId,
      newPassword,
    });
    return response.data;
  } catch (error) {
    console.error("Error in updatePassword API call:", error);
    throw error;
  }
};



export const rechercherProduit = async (nom) => {
  try {
    const response = await axios.get(`http://localhost:5000/api/produits/recherche/${nom}`);
    return response.data; // Les produits trouvés
  } catch (error) {
    if (error.response) {
      // Erreur renvoyée par le serveur (404, 500...)
      return { error: error.response.data.message };
    } else {
      // Erreur de connexion ou autre
      return { error: "Erreur de connexion au serveur" };
    }
  }
};

// Product Endpoints
export const getProduits = () => API.get("/produits");
export const getProduitById = (id) => API.get(`/produits/${id}`);
export const getProductCount = () => API.get("/produits/nombre");
export const getProductsByCategory = (category) =>
  API.get(`/produits/categorie/${category}`);
export const getProductsByBrand = (brand) =>
  API.get(`/produits/marque/${brand}`);

export const ajouterArticle = (data) => API.post("/users/produit", data);
export const modifierArticle = async (id, formData) => {
  try {
    const response = await API.put(`/users/produit/${id}`, formData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Error updating the product" };
  }
};

export const supprimerArticle = (id) => API.delete(`/users/produit/${id}`);

// User Endpoints (Client actions)
export const supprimerClient = (id) => API.delete(`/users/${id}`);
export const nombreUtilisateurs = () => API.get("/users/nombre");

// Cart & Order Endpoints


export const ajouterAuPanier = (data) => API.post("/users/panier/ajouter", data);
export const supprimerDuPanier = (data) => API.delete("/users/panier/supprimer", { data });
export const clearPanier = (data) => API.post("/users/panier/clear", data);

export const effectuerPaiement = (commandeId, data) => API.post(`/users/paiement/${commandeId}`, data);
export const creerCommande = (data) => API.post("/users/commande/create", data);
export const getCommandes = () => API.get("/users/commandes");
export const getCommandeById = (id) => API.get(`/users/commande/${id}`);

// Category API calls
export const getCategories = () => API.get('/categories');
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);
