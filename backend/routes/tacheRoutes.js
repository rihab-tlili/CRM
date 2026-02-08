const express = require('express');
const router = express.Router();
const tacheController = require('../controllers/tacheController');

router.get('/', tacheController.getAllTaches);
router.get('/:id', tacheController.getTacheById);
router.post('/', tacheController.createTache);
router.put('/:id', tacheController.updateTache);
router.delete('/:id', tacheController.deleteTache);
router.get('/search', tacheController.searchTaches);
router.get('/filter', tacheController.filterTaches);

module.exports = router;