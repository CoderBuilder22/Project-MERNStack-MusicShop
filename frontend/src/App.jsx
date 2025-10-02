import "bootstrap/dist/css/bootstrap.min.css";
import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";

// Auth Components
import Login from "./pages/Auth/Login.jsx";
import Register from "./pages/Auth/Register.jsx";
import "./pages/Auth/auth.css";
import PasswordReset from "./pages/Auth/PasswordReset";
import UpdatePassword from "./pages/Auth/UpdatePassword";

// Layout Components
import Footer from "./components/footer/footer.jsx";
import Header from "./components/header/header.jsx";

// Main Pages
import Home from "./pages/Home.jsx";
import About from "./pages/staticPages/About.jsx";
import "./pages/home.css";

// Product Pages
import Produits from "./pages/Produit/Produits.jsx";
import ProduitDetails from "./pages/Produit/ProduitDetails.jsx";

// Client Pages
import Paiement from "./pages/Client/paiement.jsx";
import Panier from "./pages/Panier/panier.jsx";
import Commande from "./pages/Client/commande.jsx";

// Admin Pages
import AdminDashboard from "./pages/Admin/Dashboard.jsx";
import GestionArticle from "./pages/Admin/GestionArticle.jsx";
import GestionClient from "./pages/Admin/GestionClient.jsx";
import GestionVente from "./pages/Admin/GestionVente.jsx";
import GestionCategory from "./pages/Admin/gestionCategory.jsx";

import Profil from "./components/Profil.jsx";

function App() {
  const location = useLocation();
  const isAuthPage = ['/login', '/register', '/password-reset', '/update-password'].some(path => 
    location.pathname.startsWith(path)
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      {!isAuthPage && <Header />}

      <div className="flex-grow-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/products" element={<Produits />} />
          <Route path="/produit/:id" element={<ProduitDetails />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/password-reset" element={<PasswordReset />} />
          <Route path="/update-password/:userId" element={<UpdatePassword />} />
          <Route path="/profile" element={<Profil />} />

          {/* Client Routes */}
          <Route path="/paiement" element={<Paiement />} />
          <Route path="/panier" element={<Panier />} />
          <Route path="/client/order/:id" element={<Commande />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/gestion-articles" element={<GestionArticle />} />
          <Route path="/admin/gestion-clients" element={<GestionClient />} />
          <Route path="/admin/gestion-ventes" element={<GestionVente />} />
          <Route path="/admin/gestion-category" element={<GestionCategory />} />
        </Routes>
      </div>

      {<Footer />}
    </div>
  );
}

export default App;