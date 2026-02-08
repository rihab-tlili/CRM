const Prospect = require('../models/prospectModel');
const Client = require('../models/clientModel');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

exports.getAllProspects = catchAsync(async (req, res, next) => {
  const prospects = await Prospect.getAll(req.query);
  
  res.status(200).json({
    status: 'success',
    results: prospects.length,
    data: { prospects }
  });
});

exports.getProspect = catchAsync(async (req, res, next) => {
  const prospect = await Prospect.getById(req.params.id);
  
  if (!prospect) {
    return next(new AppError('No prospect found with that ID', 404));
  }
  
  res.status(200).json({
    status: 'success',
    data: { prospect }
  });
});

exports.createProspect = catchAsync(async (req, res, next) => {
  try {
    const newProspect = await Prospect.create(req.body);
    
    res.status(201).json({
      status: 'success',
      data: { prospect: newProspect }
    });
  } catch (error) {
    if (error.message.includes('already exists')) {
      return next(new AppError(error.message, 400));
    }
    return next(new AppError('Error creating prospect', 500));
  }
});

exports.updateProspect = catchAsync(async (req, res, next) => {
  try {
    const prospect = await Prospect.update(req.params.id, req.body);
    
    if (!prospect) {
      return next(new AppError('No prospect found with that ID', 404));
    }
    
    res.status(200).json({
      status: 'success',
      data: { prospect }
    });
  } catch (error) {
    if (error.message === 'Prospect not found') {
      return next(new AppError(error.message, 404));
    }
    if (error.message.includes('already exists')) {
      return next(new AppError(error.message, 400));
    }
    return next(new AppError('Error updating prospect', 500));
  }
});

exports.deleteProspect = catchAsync(async (req, res, next) => {
  try {
    await Prospect.delete(req.params.id);
    
    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (error) {
    if (error.message === 'Prospect not found') {
      return next(new AppError(error.message, 404));
    }
    return next(new AppError('Error deleting prospect', 500));
  }
});

exports.getClientSuggestions = catchAsync(async (req, res, next) => {
  if (!req.query.search) {
    return next(new AppError('Please provide a search term', 400));
  }
  
  const clients = await Client.searchByName(req.query.search);
  
  res.status(200).json({
    status: 'success',
    results: clients.length,
    data: { clients }
  });
});