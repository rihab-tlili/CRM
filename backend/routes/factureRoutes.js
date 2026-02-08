const express = require('express');
const router = express.Router();
const factureController = require('../controllers/factureController');

router.post('/', factureController.creerFacture);
router.get('/:factureId', factureController.obtenirFacture);
router.get('/client/:clientId', factureController.obtenirFacturesClient);

module.exports = router;