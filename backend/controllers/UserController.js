const User = require("../models/User");
const Panier = require("../models/Panier");
const Produit = require("../models/Produit");
const Commande = require("../models/Commande");
const fs = require("fs");

const modifierClient = async (req, res) => {
  const { id } = req.params;
  const { Nom, prix, description, categorie } = req.body;

  try {
    let user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.Nom = Nom || user.Nom;
    user.prix = prix || user.prix;
    user.description = description || user.description;
    user.categorie = categorie || user.categorie;

    const updatedUser = await user.save();
    res.json(updatedUser);
  } catch (error) {
    console.error("Error updating User", error);
    res.status(500).json({ message: "Update error" });
  }
};

const supprimerClient = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await User.findByIdAndDelete(id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting User", error);
    res.status(500).json({ message: "Delete error" });
  }
};

const ajouterArticle = async (req, res) => {
  try {
    const { nom, description, prix, categorie, stock, brand } = req.body;

    // Validation checks
    if (!nom || !description || !prix || !stock || !categorie || !req.file) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        message: "Tous les champs sont requis, y compris l'image",
      });
    }

    const numericStock = Number(stock);
    if (isNaN(numericStock)) {
      throw new Error("Stock must be a valid number");
    }


    const originalFilename = req.file.originalname;
    const imagePath = `/products/${categorie}/${originalFilename}`;

    const nouveauProduit = new Produit({
      nom,
      description,
      prix: Number(prix),
      categorie,
      brand,
      stock: numericStock,
      image: imagePath,
      status: numericStock > 0 ? "in stock" : "out of stock",
    });

    await nouveauProduit.save();

    res.status(201).json({
      message: "Produit ajouté avec succès",
      produit: nouveauProduit,
    });
  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({
      message: "Erreur lors de l'ajout du produit",
      error: error.message,
    });
  }
};

const modifierArticle = async (req, res) => {
  const { id } = req.params;
  const { nom, description, prix, image, stock, categorie } = req.body;

  try {
    const produit = await Produit.findById(id);
    if (!produit) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }


    if (nom !== undefined) produit.nom = nom;
    if (description !== undefined) produit.description = description;
    if (prix !== undefined) produit.prix = prix;
    if (stock !== undefined) produit.stock = stock;
    if (categorie !== undefined) produit.categorie = categorie;

    if (image !== undefined) produit.image = image;

    await produit.save();

    res.status(200).json({
      message: "Produit modifié avec succès",
      produit,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la modification du produit",
      error: error.message,
    });
  }
};

const supprimerArticle = async (req, res) => {
  const { id } = req.params;

  try {
    const produit = await Produit.findById(id);
    if (!produit) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }

    await Produit.findByIdAndDelete(id);
    res.json({ message: "Produit supprimé avec succès" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la suppression du produit",
      error: error.message,
    });
  }
};

const ajouterAuPanier = async (req, res) => {
  const { produitId, userId } = req.body;

  try {
    const produit = await Produit.findById(produitId);
    if (!produit) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }

    let panier = await Panier.findOne({ user: userId });
    if (!panier) {
      panier = new Panier({ user: userId, produits: [] });
    }

    // Check if product already in panier
    const produitIndex = panier.produits.findIndex(
      (item) => item.produit.toString() === produitId
    );

    if (produitIndex !== -1) {
      // Increment quantity
      panier.produits[produitIndex].quantity += 1;
    } else {
      // Add new product with quantity 1
      panier.produits.push({ produit: produitId, quantity: 1 });
    }

    await panier.save();

    res.status(200).json({ message: "Produit ajouté avec succès" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de l'ajout du produit au panier",
      error: error.message,
    });
  }
};

const SupprimerDePanier = async (req, res) => {
  const { produitId, userId } = req.body;

  console.log("SupprimerDePanier called with produitId:", produitId, "userId:", userId);

  try {
    const produit = await Produit.findById(produitId);
    if (!produit) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }

    const panier = await Panier.findOne({ user: userId });
    if (!panier) {
      return res.status(404).json({ message: "Panier introuvable" });
    }

    panier.produits = panier.produits.filter(
      (item) => item.produit.toString() !== produit._id.toString()
    );

    await panier.save();

    res.status(200).json({ message: "Produit supprimé avec succès" });
  } catch (error) {
    console.error("Error in SupprimerDePanier:", error.stack || error);
    res.status(500).json({
      message: "Erreur lors de la suppression du produit",
      error: error.message,
    });
  }
};

const effectuerPaiement = async (req, res) => {
  try {
    const { commandeId } = req.params;
    const { methodePaiement } = req.body;

    const commande = await Commande.findById(commandeId);
    if (!commande) {
      return res
        .status(404)
        .json({ message: "Commande introuvable", commande });
    }

    commande.statut = "livrée";

    await commande.save();

    res
      .status(200)
      .json({ message: "Paiement effectué avec succès", commande });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors du paiement",
      error: error.message,
    });
  }
};

const nombreUtilisateurs = async (req, res) => {
  try {
    const count = await User.countDocuments({ role: "user" });
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération du nombre d'utilisateurs",
      error: error.message,
    });
  }
};

const getCommandes = async (req, res) => {
  try {
    const commandes = await Commande.find()
      .populate("utilisateur", "Nom Email")
      .populate("produits.produit", "Nom");
    res.status(200).json(commandes);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des commandes",
      error: error.message,
    });
  }
};

const creerCommande = async (req, res) => {
  try {
    const { utilisateurId, adresseLivraison, methodePaiement } = req.body;

    if (!utilisateurId || !adresseLivraison || !methodePaiement) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const user = await User.findById(utilisateurId);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    const panier = await Panier.findOne({ user: utilisateurId }).populate('produits.produit');
    if (!panier) {
      return res.status(404).json({ message: "Panier introuvable" });
    }

    console.log("Panier found:", panier);

    let total = 0;
    let quantite = 0;
    panier.produits.forEach(item => {
      if (item.produit && item.produit.prix) {
        total += item.produit.prix * item.quantity;
        quantite += item.quantity;
      }
    });

    console.log("Calculated total:", total, "Calculated quantite:", quantite);

    if (quantite === 0) {
      return res.status(400).json({ message: "Panier is empty" });
    }

    const nouvelleCommande = new Commande({
      utilisateur: utilisateurId,
      produits: panier.produits.map(item => ({
        produit: item.produit._id,
        productName: item.produit.nom,
        quantity: item.quantity,
      })),
      adresseLivraison,
      methodePaiement,
      total,
      quantite,
      statut: "en attente",
      dateCommande: new Date(),
    });

    await nouvelleCommande.save();

    res.status(201).json({ message: "Commande créée avec succès", commandeId: nouvelleCommande._id });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la création de la commande", error: error.message });
  }
};

const clearPanier = async (req, res) => {
  const { userId } = req.body;

  try {
    const panier = await Panier.findOne({ user: userId });
    if (!panier) {
      return res.status(404).json({ message: "Panier introuvable" });
    }

    panier.produits = [];
    await panier.save();

    res.status(200).json({ message: "Panier vidé avec succès" });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors du vidage du panier",
      error: error.message,
    });
  }
};

const getPanierByUserId = async (req, res) => {
  const { userId } = req.params;

  try {
    const panier = await Panier.findOne({ user: userId }).populate('produits.produit');
    if (!panier) {
      return res.status(404).json({ message: "Panier introuvable" });
    }

    res.status(200).json(panier);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération du panier",
      error: error.message,
    });
  }
};

const getCommandeById = async (req, res) => {
  try {
    const { id } = req.params;
    const commande = await Commande.findById(id).populate("utilisateur", "Nom Email");
    if (!commande) {
      return res.status(404).json({ message: "Commande introuvable" });
    }
    res.status(200).json(commande);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération de la commande",
      error: error.message,
    });
  }
};

module.exports = {
  modifierClient,
  supprimerClient,
  ajouterArticle,
  modifierArticle,
  supprimerArticle,
  ajouterAuPanier,
  SupprimerDePanier,
  clearPanier,
  getPanierByUserId,
  effectuerPaiement,
  nombreUtilisateurs,
  getCommandes,
  creerCommande,
  getCommandeById,
};
