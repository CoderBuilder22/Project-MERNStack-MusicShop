const mongoose = require("mongoose");

const ProduitSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true,
  },
  prix: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  categorie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Categorie",
    required: true,
  },
  brand: {
    type: String,
    enum: [
      "Yamaha",
      "Roland",
      "Korg",
      "Casio",
      "Fender",
      "Gibson",
      "Ibanez",
      "Bose",
    ],
  },
  stock: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["in stock", "out of stock"],
    default: "in stock",
  },
  image: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("Produit", ProduitSchema);
