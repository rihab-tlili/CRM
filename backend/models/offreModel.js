const pool = require('../config/db');

class Offre {
  static async getAll() {
    const [rows] = await pool.query(`
      SELECT o.*, c.nom AS client_nom, p.nom AS prospect_nom 
      FROM offres o
      LEFT JOIN clients c ON o.client_id = c.id
      LEFT JOIN prospects p ON o.prospect_id = p.id
    `);
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query(`
      SELECT o.*, c.nom AS client_nom, p.nom AS prospect_nom 
      FROM offres o
      LEFT JOIN clients c ON o.client_id = c.id
      LEFT JOIN prospects p ON o.prospect_id = p.id
      WHERE o.id = ?
    `, [id]);
    return rows[0];
  }

  static async create({
    client_id,
    prospect_id,
    type_offre,
    statut_offre,
    retour_offre,
    date_confirme,
    priorite,
    date_offre
  }) {
    const [result] = await pool.query(
      `INSERT INTO offres 
      (client_id, prospect_id, type_offre, statut_offre, retour_offre, date_confirme, priorite, date_offre) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [client_id, prospect_id, type_offre, statut_offre, retour_offre, date_confirme, priorite, date_offre]
    );
    return result.insertId;
  }

  static async update(id, {
    client_id,
    prospect_id,
    type_offre,
    statut_offre,
    retour_offre,
    date_confirme,
    priorite,
    date_offre
  }) {
    await pool.query(
      `UPDATE offres SET 
      client_id = ?, 
      prospect_id = ?, 
      type_offre = ?, 
      statut_offre = ?, 
      retour_offre = ?, 
      date_confirme = ?, 
      priorite = ?, 
      date_offre = ? 
      WHERE id = ?`,
      [client_id, prospect_id, type_offre, statut_offre, retour_offre, date_confirme, priorite, date_offre, id]
    );
  }

  static async delete(id) {
    await pool.query('DELETE FROM offres WHERE id = ?', [id]);
  }
}

module.exports = Offre;