const pool = require('../config/db');

const Tache = {
  async getAll() {
    const [rows] = await pool.query('SELECT * FROM taches');
    return rows;
  },

  async getById(id) {
    const [rows] = await pool.query('SELECT * FROM taches WHERE id = ?', [id]);
    return rows[0];
  },

  async create(tache) {
    const { titre, description, date_echeance, priorite, statut, responsable, projet, temps_estime } = tache;
    const [result] = await pool.query(
      'INSERT INTO taches (titre, description, date_creation, date_echeance, priorite, statut, responsable, projet, temps_estime) VALUES (?, ?, CURDATE(), ?, ?, ?, ?, ?, ?)',
      [titre, description, date_echeance, priorite, statut, responsable, projet, temps_estime]
    );
    return result.insertId;
  },

  async update(id, tache) {
    const { titre, description, date_echeance, priorite, statut, responsable, projet, temps_estime } = tache;
    const [result] = await pool.query(
      'UPDATE taches SET titre = ?, description = ?, date_echeance = ?, priorite = ?, statut = ?, responsable = ?, projet = ?, temps_estime = ? WHERE id = ?',
      [titre, description, date_echeance, priorite, statut, responsable, projet, temps_estime, id]
    );
    return result.affectedRows;
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM taches WHERE id = ?', [id]);
    return result.affectedRows;
  },

  async search(searchTerm) {
    const [rows] = await pool.query(
      'SELECT * FROM taches WHERE titre LIKE ? OR description LIKE ?',
      [`%${searchTerm}%`, `%${searchTerm}%`]
    );
    return rows;
  },

  async filterBy(filters) {
    let query = 'SELECT * FROM taches WHERE 1=1';
    const params = [];
    
    if (filters.statut && filters.statut !== 'Tous') {
      query += ' AND statut = ?';
      params.push(filters.statut);
    }
    
    if (filters.projet && filters.projet !== 'Tous') {
      query += ' AND projet = ?';
      params.push(filters.projet);
    }
    
    if (filters.responsable && filters.responsable !== 'Tous') {
      query += ' AND responsable = ?';
      params.push(filters.responsable);
    }
    
    const [rows] = await pool.query(query, params);
    return rows;
  }
};

module.exports = Tache;