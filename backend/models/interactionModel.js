const pool = require('../config/db');

class Interaction {
  static async getAll() {
    const [rows] = await pool.query(`
      SELECT i.*, 
             c.nom AS client_nom,
             p.nomProspect AS prospect_nom
      FROM interactions i
      LEFT JOIN clients c ON i.client_id = c.id
      LEFT JOIN prospects p ON i.prospect_id = p.id
      ORDER BY i.date_interaction DESC
    `);
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query('SELECT * FROM interactions WHERE id = ?', [id]);
    return rows[0];
  }

  static async create(interactionData) {
    const {
      client_id,
      prospect_id,
      type,
      date_interaction,
      duree,
      notes,
      statut,
      priorite,
      responsable,
      resultat,
      prochaine_action,
      date_prochaine_action
    } = interactionData;

    const [result] = await pool.query(
      `INSERT INTO interactions 
       (client_id, prospect_id, type, date_interaction, duree, notes, statut, priorite, responsable, resultat, prochaine_action, date_prochaine_action)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        client_id || null,
        prospect_id || null,
        type,
        date_interaction,
        duree,
        notes,
        statut,
        priorite,
        responsable,
        resultat,
        prochaine_action,
        date_prochaine_action
      ]
    );

    return this.getById(result.insertId);
  }

  static async delete(id) {
    const [result] = await pool.query('DELETE FROM interactions WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
  static async update(id, interactionData) {
    const {
      client_id,
      prospect_id,
      type,
      date_interaction,
      duree,
      notes,
      statut,
      priorite,
      responsable,
      resultat,
      prochaine_action,
      date_prochaine_action
    } = interactionData;
  
    const [result] = await pool.query(
      `UPDATE interactions SET 
         client_id = ?, 
         prospect_id = ?, 
         type = ?, 
         date_interaction = ?, 
         duree = ?, 
         notes = ?, 
         statut = ?, 
         priorite = ?, 
         responsable = ?, 
         resultat = ?, 
         prochaine_action = ?, 
         date_prochaine_action = ?
       WHERE id = ?`,
      [
        client_id || null,
        prospect_id || null,
        type,
        date_interaction,
        duree,
        notes,
        statut,
        priorite,
        responsable,
        resultat,
        prochaine_action,
        date_prochaine_action,
        id
      ]
    );
  
    if (result.affectedRows === 0) return null;
    return this.getById(id);
  }
    
}

module.exports = Interaction;