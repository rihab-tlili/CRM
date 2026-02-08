const express = require('express');
const devisController = require('../controllers/devis.controller');

const router = express.Router();


router.route('/')
    .get(devisController.getAllDevis)
    .post(devisController.createDevis);

router.route('/:id')
    .get(devisController.getDevis)
    .patch(devisController.updateDevis)
    .delete(devisController.deleteDevis);

router.patch('/:id/convert', devisController.convertToVente);
router.get('/:id/for-vente', devisController.getDevisForVenteForm);
module.exports = router;