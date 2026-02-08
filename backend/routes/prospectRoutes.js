const express = require('express');
const router = express.Router();
const prospectController = require('../controllers/prospectController');
const authController = require('../controllers/authController');

// Client suggestions route
router.get('/suggestions', prospectController.getClientSuggestions);

// Main prospect routes
router.route('/')
  .get(prospectController.getAllProspects)
  .post(prospectController.createProspect);

router.route('/:id')
  .get(prospectController.getProspect)
  .patch(prospectController.updateProspect)
  .delete(prospectController.deleteProspect); 

module.exports = router;