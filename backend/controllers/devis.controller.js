const Devis = require('../models/devis.model');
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

exports.getAllDevis = catchAsync(async (req, res, next) => {
    const devis = await Devis.getAll();
    
    res.status(200).json({
        status: 'success',
        results: devis.length,
        data: { devis }
    });
});

exports.getDevis = catchAsync(async (req, res, next) => {
    const devis = await Devis.getById(req.params.id);
    
    if (!devis) {
        return next(new AppError('No devis found with that ID', 404));
    }
    
    res.status(200).json({
        status: 'success',
        data: { devis }
    });
});

exports.createDevis = catchAsync(async (req, res, next) => {
    if (!req.body.items || !Array.isArray(req.body.items)) {
        return next(new AppError('Items must be provided as an array', 400));
    }

    if (req.body.items.length === 0) {
        return next(new AppError('At least one item is required', 400));
    }

    if (!req.body.client_id && !req.body.prospect_id) {
        return next(new AppError('Either client_id or prospect_id must be provided', 400));
    }

    if (req.body.client_id && req.body.prospect_id) {
        return next(new AppError('Cannot provide both client_id and prospect_id', 400));
    }

    const devisData = {
        date: req.body.date || new Date(),
        client_id: req.body.client_id || null,
        prospect_id: req.body.prospect_id || null,
        payment_mode: req.body.payment_mode || 'CASH',
        statut: req.body.statut || 'En attente',
        items: req.body.items.map(item => ({
            article_id: item.article_id,
            designation: item.designation,
            description: item.description,
            quantity: item.quantity || 1,
            unit_price: item.unit_price || 0,
            tva_rate: item.tva_rate || 0,
            remise: item.remise || 0
        }))
    };

    if (devisData.client_id) {
        await validateReference('clients', devisData.client_id, 'Client');
    }
    if (devisData.prospect_id) {
        await validateReference('prospects', devisData.prospect_id, 'Prospect');
    }
    for (const item of devisData.items) {
        await validateReference('articles', item.article_id, 'Article');
    }

    const devisId = await Devis.create(devisData);
    const newDevis = await Devis.getById(devisId);
    
    res.status(201).json({
        status: 'success',
        data: { devis: newDevis }
    });
});

exports.updateDevis = catchAsync(async (req, res, next) => {
    const existingDevis = await Devis.getById(req.params.id);
    if (!existingDevis) {
        return next(new AppError('No devis found with that ID', 404));
    }

    const updateData = {
        date: req.body.date || existingDevis.date,
        client_id: req.body.client_id !== undefined ? req.body.client_id : existingDevis.client_id,
        prospect_id: req.body.prospect_id !== undefined ? req.body.prospect_id : existingDevis.prospect_id,
        payment_mode: req.body.payment_mode || existingDevis.payment_mode,
        statut: req.body.statut || existingDevis.statut,
        items: req.body.items || existingDevis.items
    };

    if (updateData.client_id) {
        await validateReference('clients', updateData.client_id, 'Client');
    }
    if (updateData.prospect_id) {
        await validateReference('prospects', updateData.prospect_id, 'Prospect');
    }
    for (const item of updateData.items) {
        await validateReference('articles', item.article_id, 'Article');
    }

    await Devis.update(req.params.id, updateData);
    const updatedDevis = await Devis.getById(req.params.id);
    
    res.status(200).json({
        status: 'success',
        data: { devis: updatedDevis }
    });
});

exports.deleteDevis = catchAsync(async (req, res, next) => {
    const devis = await Devis.getById(req.params.id);
    if (!devis) {
        return next(new AppError('No devis found with that ID', 404));
    }

    await Devis.delete(req.params.id);
    
    res.status(204).json({
        status: 'success',
        data: null
    });
});

exports.convertToVente = catchAsync(async (req, res, next) => {
    const devis = await Devis.getById(req.params.id);
    if (!devis) {
        return next(new AppError('No devis found with that ID', 404));
    }

    await Devis.convertToVente(req.params.id);
    
    res.status(200).json({
        status: 'success',
        message: 'Devis converted to vente(s) successfully'
    });
});
exports.createDevis = catchAsync(async (req, res, next) => {
    console.log('Request body:', req.body);

    if (!req.body.items || !Array.isArray(req.body.items)) {
        console.log('Validation failed: Items not provided or not an array');
        return next(new AppError('Items must be provided as an array', 400));
    }

    if (req.body.items.length === 0) {
        return next(new AppError('At least one item is required', 400));
    }

    if (!req.body.client_id && !req.body.prospect_id) {
        return next(new AppError('Either client_id or prospect_id must be provided', 400));
    }

    if (req.body.client_id && req.body.prospect_id) {
        return next(new AppError('Cannot provide both client_id and prospect_id', 400));
    }

    const devisData = { 
        date: req.body.date || new Date(),
        client_id: req.body.client_id || null,
        prospect_id: req.body.prospect_id || null,
        payment_mode: req.body.payment_mode || 'CASH',
        statut: req.body.statut || 'En attente',
        items: req.body.items.map(item => ({
            article_id: item.article_id,
            designation: item.designation,
            description: item.description,
            quantity: item.quantity || 1,
            unit_price: item.unit_price || 0,
            tva_rate: item.tva_rate || 0,
            remise: item.remise || 0
        }))
    };

    if (devisData.client_id) {
        await validateReference('clients', devisData.client_id, 'Client');
    }
    if (devisData.prospect_id) {
        await validateReference('prospects', devisData.prospect_id, 'Prospect');
    }
    for (const item of devisData.items) {
        await validateReference('articles', item.article_id, 'Article');
    }

    try {
        const devisId = await Devis.create(devisData);  
        console.log('Devis created with ID:', devisId);
        const newDevis = await Devis.getById(devisId);
        console.log('Created devis:', newDevis);
        
        res.status(201).json({
            status: 'success',
            data: { devis: newDevis }
        });
    } catch (error) {
        console.error('Error creating devis:', error);
        next(error);
    }
});
exports.getAllDevis = catchAsync(async (req, res, next) => {
  try {
    console.log('Starting to fetch devis...');
    const devis = await Devis.getAll();
    console.log(`Found ${devis.length} devis records`);
    
    res.status(200).json({
      status: 'success',
      results: devis.length,
      data: { devis }
    });
  } catch (error) {
    console.error('Failed to fetch devis:', error);
    next(error);
  }
});
exports.getDevisForVenteForm = catchAsync(async (req, res, next) => {
    try {
        console.log('Fetching devis for vente form, ID:', req.params.id);
        
        // 1. Get complete devis data
        const devis = await Devis.getById(req.params.id);
        if (!devis) {
            console.error('Devis not found for ID:', req.params.id);
            return next(new AppError('Devis not found', 404));
        }

        // 2. Validate required data exists
        if (!devis.items || devis.items.length === 0) {
            console.error('Devis has no items:', devis);
            return next(new AppError('Devis contains no items', 400));
        }

        if (!devis.client_id && !devis.prospect_id) {
            console.error('Devis missing client/prospect:', devis);
            return next(new AppError('Devis must have either client or prospect', 400));
        }

        // 3. Transform to vente format
        const venteFormData = {
            source: 'devis',
            source_id: devis.id,
            client_id: devis.client_id || null,
            prospect_id: devis.prospect_id || null,
            date: new Date().toISOString().split('T')[0],
            items: devis.items.map((item, index) => {
                if (!item.article_id || !item.quantity) {
                    console.error('Invalid item at index:', index, item);
                    throw new AppError(`Item ${index} is missing required fields`, 400);
                }
                return {
                    article_id: item.article_id,
                    designation: item.designation || `Item ${index + 1}`,
                    quantity: item.quantity,
                    unit_price: item.unit_price || 0,
                    tva_rate: item.tva_rate || 0,
                    remise: item.remise || 0
                };
            }),
            notes: `Converted from devis ${devis.id}`
        };

        console.log('Successfully prepared vente form data');
        res.status(200).json({
            status: 'success',
            data: venteFormData
        });

    } catch (error) {
        console.error('Error in getDevisForVenteForm:', error);
        next(new AppError(`Failed to prepare devis for vente: ${error.message}`, 500));
    }
}); 