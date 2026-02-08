const pool = require('../config/db');
const AppError = require('../utils/appError');

class Vente {
  static async getAll() {
    try {
      const [rows] = await pool.query(`
        SELECT 
          v.*,
          a.designation AS article_name,
          c.nom AS client_name,
          p.nomProspect AS prospect_name,
          a.quantiteStock AS article_stock
        FROM ventes v
        JOIN articles a ON v.article_id = a.id
        LEFT JOIN clients c ON v.client_id = c.id
        LEFT JOIN prospects p ON v.prospect_id = p.id
        ORDER BY v.date_vente DESC
      `);
      return rows;
    } catch (error) {
      console.error('Error fetching all ventes:', error);
      throw new AppError('Failed to fetch ventes', 500);
    }
  }

  static async getById(id) {
    try {
      const [rows] = await pool.query(`
        SELECT 
          v.*,
          a.designation AS article_name,
          c.nom AS client_name,
          p.nomProspect AS prospect_name,
          a.quantiteStock AS article_stock
        FROM ventes v
        JOIN articles a ON v.article_id = a.id
        LEFT JOIN clients c ON v.client_id = c.id
        LEFT JOIN prospects p ON v.prospect_id = p.id
        WHERE v.id = ?
      `, [id]);
      
      if (rows.length === 0) {
        console.log(`Vente with ID ${id} not found`);
        return null;
      }
      return rows[0];
    } catch (error) {
      console.error(`Error fetching vente with ID ${id}:`, error);
      throw new AppError('Failed to fetch vente', 500);
    }
  }

  static validateVenteData(venteData) {
    if (!venteData) {
      throw new AppError('No vente data provided', 400);
    }
    
    const requiredFields = ['article_id', 'quantite', 'prix_unitaire'];
    const missingFields = requiredFields.filter(field => venteData[field] === undefined || venteData[field] === null);
    
    if (missingFields.length > 0) {
      throw new AppError(`Missing required fields: ${missingFields.join(', ')}`, 400);
    }

    if (!venteData.client_id && !venteData.prospect_id) {
      throw new AppError('Either client_id or prospect_id must be provided', 400);
    }

    if (isNaN(venteData.quantite) || venteData.quantite <= 0) {
      throw new AppError('Quantity must be a positive number', 400);
    }

    if (isNaN(venteData.prix_unitaire) || venteData.prix_unitaire <= 0) {
      throw new AppError('Unit price must be a positive number', 400);
    }
  }

  static async create(venteData) {
    this.validateVenteData(venteData);
    
    const connection = await pool.getConnection();
    try {
      console.log('Starting transaction for vente creation');
      await connection.beginTransaction();

      // Debug: Log incoming data
      console.log('Creating vente with data:', JSON.stringify(venteData, null, 2));

      // 1. Verify and lock article
      const [articles] = await connection.query(
        'SELECT id, quantiteStock FROM articles WHERE id = ? FOR UPDATE',
        [venteData.article_id]
      );
      
      if (articles.length === 0) {
        console.error(`Article not found: ${venteData.article_id}`);
        throw new AppError('Article not found', 404);
      }

      const article = articles[0];
      console.log(`Article stock: ${article.quantiteStock}, Requested: ${venteData.quantite}`);

      if (article.quantiteStock < venteData.quantite) {
        const msg = `Insufficient stock. Available: ${article.quantiteStock}, Requested: ${venteData.quantite}`;
        console.error(msg);
        throw new AppError(msg, 400);
      }

      // 2. Validate prospect exists (if provided)
      if (venteData.prospect_id) {
        console.log(`Validating prospect with ID: ${venteData.prospect_id}`);
        const [prospects] = await connection.query(
          'SELECT id, nomProspect FROM prospects WHERE id = ?',
          [venteData.prospect_id]
        );
        
        if (prospects.length === 0) {
          console.error(`Prospect not found: ${venteData.prospect_id}`);
          throw new AppError('Prospect not found', 404);
        }
        console.log(`Prospect validated: ${prospects[0].nomProspect}`);
      }

      // 3. Validate client exists (if provided)
      if (venteData.client_id) {
        console.log(`Validating client with ID: ${venteData.client_id}`);
        const [clients] = await connection.query(
          'SELECT id, nom FROM clients WHERE id = ?',
          [venteData.client_id]
        );
        
        if (clients.length === 0) {
          console.error(`Client not found: ${venteData.client_id}`);
          throw new AppError('Client not found', 404);
        }
        console.log(`Client validated: ${clients[0].nom}`);
      }

      // 4. Prepare and execute insertion
      const prix_total = venteData.quantite * venteData.prix_unitaire;
      const insertData = {
        article_id: venteData.article_id,
        client_id: venteData.client_id || null,
        prospect_id: venteData.prospect_id || null,
        date_vente: venteData.date_vente || new Date(),
        quantite: venteData.quantite,
        prix_unitaire: venteData.prix_unitaire,
        prix_total: prix_total,
        mode_paiement: venteData.mode_paiement || 'Espèce',
        statut: venteData.statut || 'Complété',
        volume: venteData.volume || null,
        responsable: venteData.responsable || null,
        point_de_vente: venteData.point_de_vente || null
      };

      console.log('Executing INSERT with data:', insertData);
      const [result] = await connection.query(
        `INSERT INTO ventes SET ?`,
        [insertData]
      );
      console.log('Insert result:', result);

      // 5. Update article stock
      await connection.query(
        'UPDATE articles SET quantiteStock = quantiteStock - ? WHERE id = ?',
        [venteData.quantite, venteData.article_id]
      );
      console.log('Stock updated successfully');

      await connection.commit();
      console.log('Transaction committed successfully');

      const newVente = await this.getById(result.insertId);
      console.log('Created vente:', newVente);
      return newVente;

    } catch (error) {
      console.error('Error during vente creation:', error);
      await connection.rollback();
      console.error('Transaction rolled back');
      throw error;
    } finally {
      connection.release();
      console.log('Connection released');
    }
  }

  static async update(id, venteData) {
    const connection = await pool.getConnection();
    try {
      console.log(`Starting transaction for updating vente ${id}`);
      await connection.beginTransaction();

      const existingVente = await this.getById(id);
      if (!existingVente) {
        console.error(`Vente not found: ${id}`);
        throw new AppError('Vente not found', 404);
      }

      // Validate the complete data
      const completeData = { ...existingVente, ...venteData };
      this.validateVenteData(completeData);

      // Validate prospect exists if being updated
      if (venteData.prospect_id) {
        console.log(`Validating prospect with ID: ${venteData.prospect_id}`);
        const [prospects] = await connection.query(
          'SELECT id FROM prospects WHERE id = ?',
          [venteData.prospect_id]
        );
        
        if (prospects.length === 0) {
          console.error(`Prospect not found: ${venteData.prospect_id}`);
          throw new AppError('Prospect not found', 404);
        }
      }

      // Validate client exists if being updated
      if (venteData.client_id) {
        console.log(`Validating client with ID: ${venteData.client_id}`);
        const [clients] = await connection.query(
          'SELECT id FROM clients WHERE id = ?',
          [venteData.client_id]
        );
        
        if (clients.length === 0) {
          console.error(`Client not found: ${venteData.client_id}`);
          throw new AppError('Client not found', 404);
        }
      }

      // Calculate total price
      const prix_total = completeData.quantite * completeData.prix_unitaire;

      console.log('Executing UPDATE with data:', completeData);
      await connection.query(
        `UPDATE ventes SET ? WHERE id = ?`,
        [
          {
            article_id: completeData.article_id,
            client_id: completeData.client_id,
            prospect_id: completeData.prospect_id,
            date_vente: completeData.date_vente,
            quantite: completeData.quantite,
            prix_unitaire: completeData.prix_unitaire,
            prix_total: prix_total,
            mode_paiement: completeData.mode_paiement,
            statut: completeData.statut,
            volume: completeData.volume,
            responsable: completeData.responsable,
            point_de_vente: completeData.point_de_vente
          },
          id
        ]
      );

      // Handle stock adjustments
      if (venteData.article_id || venteData.quantite) {
        if (venteData.article_id && venteData.article_id !== existingVente.article_id) {
          console.log(`Restoring stock to original article ${existingVente.article_id}`);
          await connection.query(
            'UPDATE articles SET quantiteStock = quantiteStock + ? WHERE id = ?',
            [existingVente.quantite, existingVente.article_id]
          );
        }

        const newArticleId = venteData.article_id || existingVente.article_id;
        const quantityDiff = venteData.quantite 
          ? venteData.quantite - existingVente.quantite
          : 0;
        
        console.log(`Updating stock for article ${newArticleId} with difference: ${quantityDiff}`);
        await connection.query(
          'UPDATE articles SET quantiteStock = quantiteStock - ? WHERE id = ?',
          [quantityDiff, newArticleId]
        );
      }

      await connection.commit();
      console.log(`Vente ${id} updated successfully`);
      return this.getById(id);
    } catch (error) {
      console.error(`Error updating vente ${id}:`, error);
      await connection.rollback();
      console.error('Transaction rolled back');
      throw error;
    } finally {
      connection.release();
      console.log('Connection released');
    }
  }

  static async delete(id) {
    const connection = await pool.getConnection();
    try {
      console.log(`Starting transaction for deleting vente ${id}`);
      await connection.beginTransaction();

      const vente = await this.getById(id);
      if (!vente) {
        console.error(`Vente not found: ${id}`);
        throw new AppError('Vente not found', 404);
      }

      console.log('Executing DELETE for vente:', id);
      await connection.query('DELETE FROM ventes WHERE id = ?', [id]);

      console.log(`Restoring stock for article ${vente.article_id}`);
      await connection.query(
        'UPDATE articles SET quantiteStock = quantiteStock + ? WHERE id = ?',
        [vente.quantite, vente.article_id]
      );

      await connection.commit();
      console.log(`Vente ${id} deleted successfully`);
      return true;
    } catch (error) {
      console.error(`Error deleting vente ${id}:`, error);
      await connection.rollback();
      console.error('Transaction rolled back');
      throw error;
    } finally {
      connection.release();
      console.log('Connection released');
    }
  }
}

module.exports = Vente;