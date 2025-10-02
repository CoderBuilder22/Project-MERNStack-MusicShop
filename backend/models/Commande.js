const mongoose = require("mongoose");
const Panier = require("./Panier"); 

const CommandeSchema = new mongoose.Schema({
  utilisateur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  produits: [
    {
      produit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Produit",
        required: true,
      },
      productName: {
        type: String,
        required: false
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1,
      },
    },
  ],
  dateCommande: {
    type: Date,
    default: Date.now,
  },
  statut: {
    type: String,
    enum: ["en attente", "en cours", "livrée", "annulée"],
    default: "en attente",
  },
  adresseLivraison: {
    type: String,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  quantite: {
    type: Number,
    required: true,
  },
  methodePaiement: {
    type: String,
    enum: ["carte", "paypal", "à la livraison"],
    required: true,
  },
});

module.exports = mongoose.model("Commande", CommandeSchema);
