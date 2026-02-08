const Vente = require('../models/vente');
const Client = require('../models/clientModel');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const pool = require('../config/db');

const validateReference = async (table, id, fieldName) => {
  if (!id) return true;
  
  const [results] = await pool.query(
    `SELECT id FROM ${table} WHERE id = ?`, 
    [id]
  );
  
  if (results.length === 0) {
    throw new AppError(`${fieldName} not found`, 404);
  }
  return true;
};

exports.getAllVentes = catchAsync(async (req, res, next) => {
  console.log('Fetching all ventes');
  const ventes = await Vente.getAll();
  
  res.status(200).json({
    status: 'success',
    results: ventes.length,
    data: { ventes }
  });
});

exports.getVente = catchAsync(async (req, res, next) => {
  console.log(`Fetching vente with ID: ${req.params.id}`);
  const vente = await Vente.getById(req.params.id);
  
  if (!vente) {
    console.error(`Vente not found: ${req.params.id}`);
    return next(new AppError('No vente found with that ID', 404));
  }
  
  res.status(200).json({
    status: 'success',
    data: { vente }
  });
});

exports.createVente = catchAsync(async (req, res, next) => {
  console.log('Creating new vente with data:', req.body);
  const requiredFields = ['article_id', 'quantite', 'prix_unitaire'];
  const missingFields = requiredFields.filter(field => !req.body[field]);
  
  if (missingFields.length > 0) {
    console.error('Missing required fields:', missingFields);
    return next(new AppError(`Missing required fields: ${missingFields.join(', ')}`, 400));
  }
  if (!req.body.client_id && !req.body.prospect_id) {
    console.error('Neither client_id nor prospect_id provided');
    return next(new AppError('Either client_id or prospect_id must be provided', 400));
  }

  if (req.body.client_id && req.body.prospect_id) {
    console.error('Both client_id and prospect_id provided');
    return next(new AppError('Cannot provide both client_id and prospect_id', 400));
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Prepare vente data
    const venteData = {
      article_id: req.body.article_id,
      client_id: req.body.client_id || null,
      prospect_id: req.body.prospect_id || null,
      quantite: parseFloat(req.body.quantite),
      prix_unitaire: parseFloat(req.body.prix_unitaire),
      date_vente: req.body.date_vente || new Date(),
      mode_paiement: req.body.mode_paiement || 'Espèce',
      statut: req.body.statut || 'Complété',
      volume: req.body.volume || null,
      responsable: req.body.responsable || null,
      point_de_vente: req.body.point_de_vente || null
    };

    if (venteData.prospect_id) {
      console.log(`Validating prospect ID: ${venteData.prospect_id}`);
      await validateReference('prospects', venteData.prospect_id, 'Prospect');
    }

    if (venteData.client_id) {
      console.log(`Validating client ID: ${venteData.client_id}`);
      await validateReference('clients', venteData.client_id, 'Client');
    }

    const newVente = await Vente.create(venteData);
    console.log('Vente created successfully:', newVente.id);

    if (venteData.prospect_id) {
      console.log(`Converting prospect ${venteData.prospect_id} to client`);
      
      const [prospect] = await connection.query(
        `SELECT nomProspect, email, telephone, adresse, domaineActivite 
         FROM prospects WHERE id = ?`,
        [venteData.prospect_id]
      );

      if (prospect.length > 0) {
        const [clientResult] = await connection.query(
          `INSERT INTO clients 
           (nom, email, telephone, adresse, secteur, statut, type)
           VALUES (?, ?, ?, ?, ?, 'Actif', 'Converted')`,
          [
            prospect[0].nomProspect,
            prospect[0].email,
            prospect[0].telephone,
            prospect[0].adresse,
            prospect[0].domaineActivite || 'Non spécifié'
          ]
        );

        await connection.query(
          `UPDATE ventes SET client_id = ?, prospect_id = NULL
           WHERE id = ?`,
          [clientResult.insertId, newVente.id]
        );

        await connection.query(
          `DELETE FROM prospects WHERE id = ?`,
          [venteData.prospect_id]
        );

        console.log(`Prospect converted to client ${clientResult.insertId}`);
      }
    }

    if (venteData.client_id) {
      console.log(`Checking VIP status for client ${venteData.client_id}`);
      
      const salesCount = await Client.getSalesCount(venteData.client_id);
      const VIP_THRESHOLD = 5; 
      
      console.log(`Client ${venteData.client_id} has ${salesCount} sales`);

      if (salesCount >= VIP_THRESHOLD) {
        console.log(`Promoting client ${venteData.client_id} to VIP status`);
        await Client.updateVipStatus(venteData.client_id, true);
      }
    }

    await connection.commit();
    
    const updatedVente = await Vente.getById(newVente.id);
    
    res.status(201).json({
      status: 'success',
      data: { vente: updatedVente }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Error creating vente:', error.message);
    next(error);
  } finally {
    connection.release();
  }
});

exports.updateVente = catchAsync(async (req, res, next) => {
  console.log(`Updating vente with ID: ${req.params.id}`);
  
  const existingVente = await Vente.getById(req.params.id);
  if (!existingVente) {
    console.error(`Vente not found: ${req.params.id}`);
    return next(new AppError('No vente found with that ID', 404));
  }

  const updateData = {
    ...req.body,
    client_id: req.body.client_id !== undefined ? req.body.client_id : existingVente.client_id,
    prospect_id: req.body.prospect_id !== undefined ? req.body.prospect_id : existingVente.prospect_id
  };

  try {
    if (updateData.prospect_id) {
      console.log(`Validating prospect ID: ${updateData.prospect_id}`);
      await validateReference('prospects', updateData.prospect_id, 'Prospect');
    }

    if (updateData.client_id) {
      console.log(`Validating client ID: ${updateData.client_id}`);
      await validateReference('clients', updateData.client_id, 'Client');
    }

    const updatedVente = await Vente.update(req.params.id, updateData);
    console.log(`Vente ${req.params.id} updated successfully`);
    
    res.status(200).json({
      status: 'success',
      data: { vente: updatedVente }
    });

  } catch (error) {
    console.error(`Error updating vente ${req.params.id}:`, error.message);
    next(error);
  }
});

exports.deleteVente = catchAsync(async (req, res, next) => {
  console.log(`Deleting vente with ID: ${req.params.id}`);
  
  const vente = await Vente.getById(req.params.id);
  if (!vente) {
    console.error(`Vente not found: ${req.params.id}`);
    return next(new AppError('No vente found with that ID', 404));
  }

  try {
    await Vente.delete(req.params.id);
    console.log(`Vente ${req.params.id} deleted successfully`);
    
    res.status(204).json({
      status: 'success',
      data: null
    });

  } catch (error) {
    console.error(`Error deleting vente ${req.params.id}:`, error.message);
    next(error);
  }
});

exports.getClientVenteCount = catchAsync(async (req, res, next) => {
  const clientId = req.params.clientId;
  console.log(`Fetching vente count for client: ${clientId}`);
  
  const [result] = await pool.query(
    'SELECT COUNT(*) as venteCount FROM ventes WHERE client_id = ?',
    [clientId]
  );
  
  res.status(200).json({
    status: 'success',
    data: {
      venteCount: result[0].venteCount
    }
  });
});

exports.getProspectVenteCount = catchAsync(async (req, res, next) => {
  const prospectId = req.params.prospectId;
  console.log(`Fetching vente count for prospect: ${prospectId}`);
  
  const [result] = await pool.query(
    'SELECT COUNT(*) as venteCount FROM ventes WHERE prospect_id = ?',
    [prospectId]
  );
  
  res.status(200).json({
    status: 'success',
    data: {
      venteCount: result[0].venteCount
    }
  });
});

exports.getProspectVentes = catchAsync(async (req, res, next) => {
  const prospectId = req.params.prospectId;
  console.log(`Fetching ventes for prospect: ${prospectId}`);
  
  const [result] = await pool.query(
    `SELECT v.*, a.designation AS article_name, p.nomProspect AS prospect_name
     FROM ventes v
     JOIN articles a ON v.article_id = a.id
     JOIN prospects p ON v.prospect_id = p.id
     WHERE v.prospect_id = ?`,
    [prospectId]
  );
  
  res.status(200).json({
    status: 'success',
    results: result.length,
    data: { ventes: result }
  });
});

exports.getClientVentes = catchAsync(async (req, res, next) => {
  const clientId = req.params.clientId;
  console.log(`Fetching ventes for client: ${clientId}`);
  
  const [result] = await pool.query(
    `SELECT v.*, a.designation AS article_name, c.nom AS client_name, c.is_vip
     FROM ventes v
     JOIN articles a ON v.article_id = a.id
     JOIN clients c ON v.client_id = c.id
     WHERE v.client_id = ?`,
    [clientId]
  );
  
  res.status(200).json({
    status: 'success',
    results: result.length,
    data: { ventes: result }
  });
});

exports.getVipClients = catchAsync(async (req, res, next) => {
  console.log('Fetching VIP clients');
  const vipClients = await Client.getVipClients();
  
  res.status(200).json({
    status: 'success',
    results: vipClients.length,
    data: { clients: vipClients }
  });
});
