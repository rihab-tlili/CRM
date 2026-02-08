const Offre = require('../models/offreModel');

exports.getAllOffres = async (req, res) => {
  try {
    const offres = await Offre.getAll();
    res.json(offres);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOffreById = async (req, res) => {
  try {
    const offre = await Offre.getById(req.params.id);
    if (!offre) {
      return res.status(404).json({ message: 'Offre not found' });
    }
    res.json(offre);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createOffre = async (req, res) => {
  try {
    const offreId = await Offre.create(req.body);
    res.status(201).json({ id: offreId, ...req.body });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateOffre = async (req, res) => {
  try {
    await Offre.update(req.params.id, req.body);
    res.json({ message: 'Offre updated successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteOffre = async (req, res) => {
  try {
    await Offre.delete(req.params.id);
    res.json({ message: 'Offre deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};