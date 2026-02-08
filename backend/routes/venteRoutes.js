const express = require('express');
const router = express.Router();
const venteController = require('../controllers/venteController');

router.route('/')
  .get(venteController.getAllVentes)
  .post(venteController.createVente);

router.route('/:id')
  .get(venteController.getVente)
  .patch(venteController.updateVente)
  .delete(venteController.deleteVente);

router.get('/client/:clientId', venteController.getClientVentes);
router.get('/client/:clientId/count', venteController.getClientVenteCount);

router.get('/prospect/:prospectId', venteController.getProspectVentes);
router.get('/prospect/:prospectId/count', venteController.getProspectVenteCount);

router.post('/', async (req, res) => {
  try {
    const { article_id, prospect_id, quantite } = req.body;

    const prospect = await Prospect.findByPk(prospect_id);
    if (!prospect) {
      return res.status(400).json({ error: "Prospect not found" });
    }

    const vente = await Vente.create({
      article_id,
      prospect_id,
      client_id: null, 
      quantite,
        
    });

    res.status(201).json(vente);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});
module.exports = router;