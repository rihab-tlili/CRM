const Interaction = require('../models/interactionModel');

exports.getAllInteractions = async (req, res) => {
  try {
    const interactions = await Interaction.getAll();
    res.json({ data: { interactions } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createInteraction = async (req, res) => {
  try {
    if ((!req.body.client_id && !req.body.prospect_id) || !req.body.type || !req.body.date_interaction) {
      return res.status(400).json({ message: "Veuillez fournir un client ou un prospect, un type et une date d'interaction" });
    }

    const newInteraction = await Interaction.create(req.body);
    res.status(201).json({ data: { interaction: newInteraction } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteInteraction = async (req, res) => {
  try {
    const deleted = await Interaction.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Interaction non trouvée' });
    }
    res.json({ message: 'Interaction supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.updateInteraction = async (req, res) => {
  try {
    const id = req.params.id;
    const updatedInteraction = await Interaction.update(id, req.body);

    if (!updatedInteraction) {
      return res.status(404).json({ message: "Interaction non trouvée pour mise à jour" });
    }

    res.json({
      message: "Interaction mise à jour avec succès",
      data: { interaction: updatedInteraction }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
