const express = require('express');
const router = express.Router();
const interactionController = require('../controllers/interactionController');

router.get('/', interactionController.getAllInteractions);
router.post('/', interactionController.createInteraction);
router.delete('/:id', interactionController.deleteInteraction);
router.put('/interactions/:id', interactionController.updateInteraction);


module.exports = router; 