const mongoose = require("mongoose");
const Produit = require("../models/Produit");

const PanierSchema = new mongoose.Schema({
  user: {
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
      quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1,
      },
    },
  ],
  date: {
    type: Date,
    required: true,
    default: Date.now,
  },
  EtatPaiement: {
    type: String,
    required: true,
    default: "pending",
  },
  MontantTotal: {
    type: String,
    required: true,
    default: "0",
  },
  quantite: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
});
module.exports = mongoose.model("Panier", PanierSchema);
