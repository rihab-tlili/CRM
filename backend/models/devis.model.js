const pool = require('../config/db');
const AppError = require('../utils/appError');

class Devis {
    static async generateDevisNumber() {
        const year = new Date().getFullYear();
        const [result] = await pool.query(
            'SELECT MAX(devis_number) as last_number FROM devis WHERE devis_number LIKE ?',
            [`DEV-${year}-%`]
        );
        
        let nextNumber = 1;
        if (result[0].last_number) {
            const parts = result[0].last_number.split('-');
            nextNumber = parseInt(parts[2]) + 1;
        }
        
        return `DEV-${year}-${nextNumber.toString().padStart(4, '0')}`;
    }

    static async create(devisData) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const devis_number = await this.generateDevisNumber();
            
            // Insert devis
            const [devisResult] = await connection.query(
                'INSERT INTO devis (devis_number, date, client_id, prospect_id, payment_mode, statut) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    devis_number,
                    devisData.date || new Date(),
                    devisData.client_id || null,
                    devisData.prospect_id || null,
                    devisData.payment_mode || 'CASH',
                    devisData.statut || 'En attente'
                ]
            );
            
            const devisId = devisResult.insertId;
            
            for (const item of devisData.items) {
                await connection.query(
                    'INSERT INTO devis_items (devis_id, article_id, designation, description, quantity, unit_price, tva_rate, remise) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [
                        devisId,
                        item.article_id,
                        item.designation || null,
                        item.description || null,
                        item.quantity || 1,
                        item.unit_price || 0,
                        item.tva_rate || 0,
                        item.remise || 0
                    ]
                );
            }
            
            await connection.commit();
            return devisId;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

   static async getAll() {
    const [devis] = await pool.query(`
        SELECT d.*, 
               c.nom AS client_name,
               p.nomProspect AS prospect_name
        FROM devis d
        LEFT JOIN clients c ON d.client_id = c.id
        LEFT JOIN prospects p ON d.prospect_id = p.id
        ORDER BY d.date DESC
    `);
    
    for (const d of devis) {
        const [items] = await pool.query(`
            SELECT di.*, a.designation AS article_name
            FROM devis_items di
            LEFT JOIN articles a ON di.article_id = a.id
            WHERE di.devis_id = ?
        `, [d.id]);
        d.items = items;
    }
    
    return devis;
}
   static async getById(id) {
    const [devis] = await pool.query(`
        SELECT d.*, 
               c.nom AS client_name, c.email AS client_email, c.telephone AS client_phone,
               p.nomProspect AS prospect_name, p.email AS prospect_email, p.telephone AS prospect_phone
        FROM devis d
        LEFT JOIN clients c ON d.client_id = c.id
        LEFT JOIN prospects p ON d.prospect_id = p.id
        WHERE d.id = ?
    `, [id]);

    if (!devis.length) return null;

    const [items] = await pool.query(`
        SELECT di.*, a.designation AS article_name
        FROM devis_items di
        LEFT JOIN articles a ON di.article_id = a.id
        WHERE di.devis_id = ?
    `, [id]);

    return {
        ...devis[0],
        items
    };
}
    static async update(id, devisData) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            
            await connection.query(
                'UPDATE devis SET date = ?, client_id = ?, prospect_id = ?, payment_mode = ?, statut = ? WHERE id = ?',
                [
                    devisData.date,
                    devisData.client_id || null,
                    devisData.prospect_id || null,
                    devisData.payment_mode,
                    devisData.statut,
                    id
                ]
            );
            
            await connection.query('DELETE FROM devis_items WHERE devis_id = ?', [id]);
            
            for (const item of devisData.items) {
                await connection.query(
                    'INSERT INTO devis_items (devis_id, article_id, designation, description, quantity, unit_price, tva_rate, remise) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [
                        id,
                        item.article_id,
                        item.designation || null,
                        item.description || null,
                        item.quantity || 1,
                        item.unit_price || 0,
                        item.tva_rate || 0,
                        item.remise || 0
                    ]
                );
            }
            
            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async delete(id) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            
            await connection.query('DELETE FROM devis_items WHERE devis_id = ?', [id]);
            const [result] = await connection.query('DELETE FROM devis WHERE id = ?', [id]);
            
            await connection.commit();
            return result.affectedRows > 0;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async convertToVente(devisId) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            
            const [devis] = await connection.query('SELECT * FROM devis WHERE id = ?', [devisId]);
            if (!devis.length) {
                throw new AppError('Devis not found', 404);
            }
            
            const [items] = await connection.query('SELECT * FROM devis_items WHERE devis_id = ?', [devisId]);
            
            for (const item of items) {
                await connection.query(
                    'INSERT INTO ventes (article_id, client_id, prospect_id, quantite, prix_unitaire, date_vente, mode_paiement, statut) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [
                        item.article_id,
                        devis[0].client_id,
                        devis[0].prospect_id,
                        item.quantity,
                        item.unit_price,
                        new Date(),
                        devis[0].payment_mode,
                        'Complété'
                    ]
                );
            }
            
            await connection.query('UPDATE devis SET statut = "Converti" WHERE id = ?', [devisId]);
        
            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}

module.exports = Devis;