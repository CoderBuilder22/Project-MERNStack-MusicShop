const express = require("express");
const router = express.Router();
const {afficherDetails,nombreProduits,afficherParCategorie,afficherParMarque,RechrecheProduit,getProduitById} = require('../controllers/ProduitController');

router.get('/',afficherDetails);
router.get('/nombre', nombreProduits);
router.get('/categorie/:categorie', afficherParCategorie);
router.get('/marque/:marque', afficherParMarque);
router.get('/recherche/:nom', RechrecheProduit);
router.get('/:id', getProduitById);
module.exports = router;