const Tache = require('../models/tacheModel');

exports.getAllTaches = async (req, res) => {
  try {
    const taches = await Tache.getAll();
    res.json(taches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTacheById = async (req, res) => {
  try {
    const tache = await Tache.getById(req.params.id);
    if (!tache) {
      return res.status(404).json({ message: 'Tâche non trouvée' });
    }
    res.json(tache);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTache = async (req, res) => {
  try {
    const newTache = {
      titre: req.body.titre,
      description: req.body.description,
      date_echeance: req.body.dateEcheance,
      priorite: req.body.priorite,
      statut: req.body.statut,
      responsable: req.body.responsable,
      projet: req.body.projet,
      temps_estime: req.body.tempsEstime
    };
    
    const id = await Tache.create(newTache);
    res.status(201).json({ id, ...newTache });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateTache = async (req, res) => {
  try {
    const updatedTache = {
      titre: req.body.titre,
      description: req.body.description,
      date_echeance: req.body.dateEcheance,
      priorite: req.body.priorite,
      statut: req.body.statut,
      responsable: req.body.responsable,
      projet: req.body.projet,
      temps_estime: req.body.tempsEstime
    };
    
    const affectedRows = await Tache.update(req.params.id, updatedTache);
    if (affectedRows === 0) {
      return res.status(404).json({ message: 'Tâche non trouvée' });
    }
    res.json({ id: req.params.id, ...updatedTache });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteTache = async (req, res) => {
  try {
    const affectedRows = await Tache.delete(req.params.id);
    if (affectedRows === 0) {
      return res.status(404).json({ message: 'Tâche non trouvée' });
    }
    res.json({ message: 'Tâche supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.searchTaches = async (req, res) => {
  try {
    const taches = await Tache.search(req.query.term);
    res.json(taches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.filterTaches = async (req, res) => {
  try {
    const filters = {
      statut: req.query.statut,
      projet: req.query.projet,
      responsable: req.query.responsable
    };
    
    const taches = await Tache.filterBy(filters);
    res.json(taches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};