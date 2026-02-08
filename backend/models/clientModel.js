const pool = require('../config/db');

class Client {
  static async getAll() {
    const [rows] = await pool.query('SELECT * FROM clients WHERE is_deleted = FALSE');
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query('SELECT * FROM clients WHERE id = ? AND is_deleted = FALSE', [id]);
    return rows[0] || null;
  }

  static async validateClientData(clientData, id = null) {
    const requiredFields = ['nom', 'email', 'telephone'];
    const missingFields = requiredFields.filter(field => !clientData[field]);
    
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    if (clientData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientData.email)) {
      throw new Error('Invalid email format');
    }

    const [existing] = await pool.query(
      'SELECT id FROM clients WHERE email = ? AND is_deleted = FALSE AND id != ?',
      [clientData.email, id]
    );

    if (existing.length > 0) {
      throw new Error('Email already exists for another client');
    }
  }

  static async create(clientData) {
    await this.validateClientData(clientData);
    
    const { 
      nom, type, statut, secteur, telephone, email, 
      adresse, ville, codePostal, commercial, 
      source, potentiel, chiffreAffaire, notes, actionprevoi 
    } = clientData;
    
    try {
      const [result] = await pool.query(
        `INSERT INTO clients 
        (nom, type, statut, secteur, telephone, email, adresse, ville, codePostal, 
         commercial, source, potentiel, chiffreAffaire, notes, actionprevoi)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [nom, type, statut, secteur, telephone, email, adresse, ville, codePostal, 
         commercial, source, potentiel, chiffreAffaire, notes, actionprevoi]
      );
      
      return this.getById(result.insertId);
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw new Error('Email already exists for another client');
      }
      throw err;
    }
  }

  static async update(id, clientData) {
    const existingClient = await this.getById(id);
    if (!existingClient) {
      return null;
    }

    await this.validateClientData({ ...existingClient, ...clientData }, id);
    
    const { 
      nom, type, statut, secteur, telephone, email, 
      adresse, ville, codePostal, commercial, 
      source, potentiel, chiffreAffaire, notes, actionprevoi 
    } = clientData;
    
    try {
      await pool.query(
        `UPDATE clients SET 
        nom = ?, type = ?, statut = ?, secteur = ?, telephone = ?, email = ?, 
        adresse = ?, ville = ?, codePostal = ?, commercial = ?, 
        source = ?, potentiel = ?, chiffreAffaire = ?, notes = ?, actionprevoi = ?
        WHERE id = ? AND is_deleted = FALSE`,
        [nom, type, statut, secteur, telephone, email, adresse, ville, codePostal, 
         commercial, source, potentiel, chiffreAffaire, notes, actionprevoi, id]
      );
      
      return this.getById(id);
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw new Error('Email already exists for another client');
      }
      throw err;
    }
  }

  static async delete(id) {
    const client = await this.getById(id);
    if (!client) {
      return false;
    }
    
    await pool.query('UPDATE clients SET is_deleted = TRUE WHERE id = ?', [id]);
    return true;
  }

  static async searchByName(name) {
    const [rows] = await pool.query(
      'SELECT * FROM clients WHERE LOWER(nom) LIKE LOWER(?) AND is_deleted = FALSE', 
      [`%${name.trim()}%`]
    );
    return rows;
  }

  static async restore(id) {
    const [result] = await pool.query(
      'UPDATE clients SET is_deleted = FALSE WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async getArchived() {
    const [rows] = await pool.query('SELECT * FROM clients WHERE is_deleted = TRUE');
    return rows;
  }
   static async getSalesCount(clientId) {
  const [results] = await pool.query(
    'SELECT COUNT(*) as salesCount FROM ventes WHERE client_id = ?',
    [clientId]
  );
  console.log('Sales count results:', results); 
  return results[0].salesCount;
}

   static async getVipClients() {
    const [rows] = await pool.query(
      'SELECT * FROM clients WHERE is_vip = TRUE AND is_deleted = FALSE'
    );
    return rows;
  }
  static async updateVipStatus(clientId, isVip) {
  await pool.query(
    'UPDATE clients SET is_vip = ? WHERE id = ? AND is_deleted = FALSE',
    [isVip, clientId]
  );
  return this.getById(clientId);
}


}

module.exports = Client;