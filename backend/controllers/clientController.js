const Client = require('../models/clientModel');

exports.getAllClients = async (req, res) => {
  try {
    const clients = await Client.getAll();
    res.json(clients);
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({ message: 'Server error while fetching clients' });
  }
};

exports.getClientById = async (req, res) => {
  try {
    const client = await Client.getById(req.params.id);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.json(client);
  } catch (error) {
    console.error(`Error fetching client ${req.params.id}:`, error);
    res.status(500).json({ message: 'Server error while fetching client' });
  }
};

exports.createClient = async (req, res) => {
  try {
    const newClient = await Client.create(req.body);
    res.status(201).json(newClient);
  } catch (error) {
    console.error('Error creating client:', error);
    if (error.message.includes('already exists')) {
      res.status(400).json({ message: 'Client with this email already exists' });
    } else if (error.message.startsWith('Missing required fields')) {
      res.status(400).json({ message: error.message });
    } else if (error.message === 'Invalid email format') {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error while creating client' });
    }
  }
};

exports.updateClient = async (req, res) => {
  try {
    const updatedClient = await Client.update(req.params.id, req.body);
    if (!updatedClient) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.json(updatedClient);
  } catch (error) {
    console.error(`Error updating client ${req.params.id}:`, error);
    if (error.message.startsWith('Missing required fields')) {
      res.status(400).json({ message: error.message });
    } else if (error.message === 'Invalid email format') {
      res.status(400).json({ message: error.message });
    } else if (error.message.includes('already exists')) {
      res.status(400).json({ message: 'Email already exists for another client' });
    } else {
      res.status(500).json({ message: 'Server error while updating client' });
    }
  }
};

exports.deleteClient = async (req, res) => {
  try {
    const success = await Client.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error(`Error deleting client ${req.params.id}:`, error);
    res.status(500).json({ message: 'Server error while deleting client' });
  }
};

exports.searchClients = async (req, res) => {
  try {
    const { name } = req.query;
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }
    
    const clients = await Client.searchByName(name);
    res.json(clients);
  } catch (error) {
    console.error('Error searching clients:', error);
    res.status(500).json({ message: 'Server error while searching clients' });
  }
};

exports.getVipClients = async (req, res) => {
  try {
    const vipClients = await Client.getVipClients();
    res.status(200).json(vipClients);
  } catch (error) {
    console.error('Error fetching VIP clients:', error);
    res.status(500).json({ 
      message: 'Server error while fetching VIP clients',
      error: error.message 
    });
  }
};