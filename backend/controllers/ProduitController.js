const Produit = require("../models/Produit");

const afficherDetails = async (req, res) => {
  try {
    const details = await Produit.find();
    res.json(details);
  } catch (error) {
    res.status(500).json({ message: "Produit introuvable" });
  }
};

const nombreProduits = async (req, res) => {
  try {
    const count = await Produit.countDocuments();
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération du nombre de produits",
      error: error.message,
    });
  }
};

const afficherParCategorie = async (req, res) => {
  try {
    const { categorie } = req.params;
    const produits = await Produit.find({ categorie });
    if (produits.length === 0) {
      return res
        .status(404)
        .json({ message: "Aucun produit trouvé dans cette catégorie" });
    }
    res.status(200).json(produits);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des produits par catégorie",
      error: error.message,
    });
  }
};

const afficherParMarque = async (req, res) => {
  try {
    const { marque } = req.params;
    const produits = await Produit.find({ marque });
    if (produits.length === 0) {
      return res
        .status(404)
        .json({ message: "Aucun produit trouvé pour cette marque" });
    }
    res.status(200).json(produits);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des produits par marque",
      error: error.message,
    });
  }
};

const RechrecheProduit = async (req, res) => {
  try {
    const { nom } = req.params;
    const produits = await Produit.find({ nom: { $regex: nom, $options: "i" } });
    if (produits.length === 0) {
      return res
        .status(404)
        .json({ message: "Aucun produit trouvé avec ce nom" });
    }
    res.status(200).json(produits);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la recherche du produit",
      error: error.message,
    });
  }
};


const getProduitById = async (req, res) => {
  try {
    const produit = await Produit.findById(req.params.id);
    if (!produit) {
      return res.status(404).json({ message: "Produit non trouvé" });
    }
    res.status(200).json(produit);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération du produit", error: error.message });
  }
};

module.exports = {
  afficherDetails,
  nombreProduits,
  afficherParCategorie,
  afficherParMarque,
  RechrecheProduit,
  getProduitById,
};
