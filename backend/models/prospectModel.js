const db = require('../config/db');
const Client = require('./clientModel');

const Prospect = {
  async getAll(query) {
    let sql = 'SELECT * FROM prospects';
    const params = [];
    
    if (query.search) {
      sql += ' WHERE nomProspect LIKE ?';
      params.push(`%${query.search}%`);
    }
    
    const [rows] = await db.query(sql, params);
    return rows;
  },

  async getById(id) {
    const [rows] = await db.query(`
      SELECT p.*, c.nom as clientName 
      FROM prospects p
      LEFT JOIN clients c ON p.clientId = c.id
      WHERE p.id = ?
    `, [id]);
    return rows[0] || null;
  },

  async getByEmail(email) {
    const [rows] = await db.query('SELECT * FROM prospects WHERE email = ?', [email]);
    return rows[0] || null;
  },

  async create(prospectData) {
    // Check if email already exists in prospects
    const existingProspect = await this.getByEmail(prospectData.email);
    if (existingProspect) {
      throw new Error('Email already exists in prospects');
    }

    let clientId = null;
    let statut = 'Nouveau';
    
    if (prospectData.clientId) {
      clientId = prospectData.clientId;
      statut = 'Ancien';
    } else if (prospectData.nomProspect) {
      const clients = await Client.searchByName(prospectData.nomProspect);
      if (clients.length > 0) {
        clientId = clients[0].id;
        statut = 'Ancien';
      }
    }

    const {
      nomProspect, domaineActivite, siteWeb, premierResponsable, 
      adresse, modeProspection, date, nomContact, servicePropose, 
      faisabilite, email, telephone, notes
    } = prospectData;

    const [result] = await db.query(
      `INSERT INTO prospects 
      (clientId, nomProspect, domaineActivite, siteWeb, premierResponsable, adresse, 
       modeProspection, date, nomContact, servicePropose, faisabilite, 
       email, telephone, notes, statut, dateCreation) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        clientId, nomProspect, domaineActivite, siteWeb, premierResponsable, adresse,
        modeProspection, date || new Date().toISOString().split('T')[0], 
        nomContact, servicePropose, faisabilite,
        email, telephone, notes, statut
      ]
    );
    
    return this.getById(result.insertId);
  },

  async update(id, prospectData) {
    const existingProspect = await this.getById(id);
    if (!existingProspect) {
      throw new Error('Prospect not found');
    }

    // Check if email is being changed to one that already exists
    if (prospectData.email && prospectData.email !== existingProspect.email) {
      const existingWithEmail = await this.getByEmail(prospectData.email);
      if (existingWithEmail) {
        throw new Error('Email already exists in prospects');
      }
    }

    // Client status logic
    let clientId = existingProspect.clientId;
    let statut = existingProspect.statut;
    
    if (prospectData.clientId !== undefined) {
      clientId = prospectData.clientId;
      statut = prospectData.clientId ? 'Ancien' : 'Nouveau';
    }

    const updatedData = { ...existingProspect, ...prospectData };

    await db.query(
      `UPDATE prospects SET 
        clientId = ?, nomProspect = ?, domaineActivite = ?, siteWeb = ?, 
        premierResponsable = ?, adresse = ?, modeProspection = ?, date = ?, 
        nomContact = ?, servicePropose = ?, faisabilite = ?, email = ?, 
        telephone = ?, notes = ?, statut = ?, dateModification = NOW()
       WHERE id = ?`,
      [
        clientId, updatedData.nomProspect, updatedData.domaineActivite, 
        updatedData.siteWeb, updatedData.premierResponsable, updatedData.adresse,
        updatedData.modeProspection, updatedData.date, updatedData.nomContact,
        updatedData.servicePropose, updatedData.faisabilite, updatedData.email,
        updatedData.telephone, updatedData.notes, statut, id
      ]
    );
    
    return this.getById(id);
  },

  async delete(id) {
    const prospect = await this.getById(id);
    if (!prospect) {
      throw new Error('Prospect not found');
    }
    
    await db.query('DELETE FROM prospects WHERE id = ?', [id]);
    return true;
  }
};

module.exports = Prospect;