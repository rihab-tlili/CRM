const Facture = require('../models/Facture');
const Ventes = require('../models/Vente');

exports.creerFacture = async (req, res) => {
    try {
        const { clientId, modePaiement, remise, venteIds } = req.body;

        const ventes = await Ventes.obtenirParIds(venteIds);
        const montantTotal = ventes.reduce((sum, vente) => sum + vente.prix_total, 0);
        
        const montantApresRemise = montantTotal - remise;
        const tva = montantApresRemise * 0.2;
        const montantFinal = montantApresRemise + tva;

        const factureId = await Facture.creer(
            clientId,
            modePaiement,
            remise,
            tva,
            montantFinal
        );

        for (const venteId of venteIds) {
            await Facture.ajouterVente(factureId, venteId);
        }

        res.status(201).json({ factureId });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.obtenirFacture = async (req, res) => {
    try {
        const { factureId } = req.params;
        const facture = await Facture.obtenirDetails(factureId);
        res.json(facture);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.obtenirFacturesClient = async (req, res) => {
    try {
        const { clientId } = req.params;
        const factures = await Facture.obtenirFacturesClient(clientId);
        res.json(factures);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};