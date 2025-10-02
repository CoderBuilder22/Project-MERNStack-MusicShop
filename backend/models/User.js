const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    Nom: {
        type: String,
        required: true,
    },
    Prenom: {
        type: String,
        required: true,
    },
    Email: {
        type: String,
        required: true,
        unique: true,
    },
    MotDePasse: {
        type: String,
        required: true,
    },
    Adresse: {
        type: String,
        required: true,
    },
    Telephone: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        required: true,
        enum: ["user", "admin", "responsable vente"],
        default: "user" 
    }
});

module.exports = mongoose.model("User", UserSchema);
