const express = require("express");
const router = express.Router();
const {
  modifierClient,
  supprimerClient,
  ajouterArticle,
  modifierArticle,
  supprimerArticle,
  ajouterAuPanier,
  SupprimerDePanier,
  clearPanier,
  getPanierByUserId,
  creerCommande,
  effectuerPaiement,
  nombreUtilisateurs,
  getCommandes,
  getCommandeById,
} = require("../controllers/UserController");
const upload = require('../config/upload');

// admin responsable vente routes
router.delete("/:id", supprimerClient);


router.post("/produit", upload.single('image'), ajouterArticle);
router.put("/produit/:id", upload.single('image'), (req, res, next) => {
  console.log("PUT request received at /api/users/produit/:id", req.params.id);
  next();
}, modifierArticle);

router.delete("/produit/:id", supprimerArticle);

// client routes
router.post("/panier/ajouter", ajouterAuPanier);
router.delete("/panier/supprimer", SupprimerDePanier);
router.post("/panier/clear", clearPanier);
router.get("/panier/:userId", getPanierByUserId);

router.post("/paiement/:commandeId", effectuerPaiement);
router.post("/commande/create", creerCommande);

router.get("/nombre", nombreUtilisateurs);

router.get("/commandes", getCommandes);
router.get("/commande/:id", getCommandeById);


module.exports = router;