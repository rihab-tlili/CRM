const db = require('../config/db');

class Article {
    static async getAll(searchTerm = '', selectedCategory = 'Tous', page = 1, limit = 6) {
        const offset = (page - 1) * limit;

        let query = 'SELECT * FROM articles WHERE actif = 1';
        const params = [];

        if (searchTerm) {
            query += ' AND designation LIKE ?';
            params.push(`%${searchTerm}%`);
        }

        if (selectedCategory !== 'Tous') {
            query += ' AND categorie = ?';
            params.push(selectedCategory);
        }

        query += ' ORDER BY designation LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [rows] = await db.query(query, params);
        return rows;
    }

    static async getCount(searchTerm = '', selectedCategory = 'Tous') {
        let query = 'SELECT COUNT(*) as total FROM articles WHERE actif = 1';
        const params = [];

        if (searchTerm) {
            query += ' AND designation LIKE ?';
            params.push(`%${searchTerm}%`);
        }

        if (selectedCategory !== 'Tous') {
            query += ' AND categorie = ?';
            params.push(selectedCategory);
        }

        const [result] = await db.query(query, params);
        return result[0].total;
    }

    static async getById(id) {
        const [rows] = await db.query('SELECT * FROM articles WHERE id = ?', [id]);
        return rows[0];
    }

    static async create(articleData) {
        if (!articleData.designation) {
            throw new Error('Designation is required');
        }

        const {
            designation, categorie, prixUnitaire, 
            quantiteStock = 0, seuilMinimum = 0,
            stockInitial = 0, stockSecurite = 0, 
            delaiReapprovisionnement = 0, typeArticle = 'Standard',
            stockAlerte = 0, responsable = 'System', actif = 1
        } = articleData;

        const [result] = await db.query(
            `INSERT INTO articles 
            (designation, categorie, prixUnitaire, quantiteStock, seuilMinimum, 
             stockInitial, stockSecurite, delaiReapprovisionnement, typeArticle, 
             stockAlerte, responsable, actif, dateCreation) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE())`,
            [
                designation, categorie, prixUnitaire, quantiteStock, seuilMinimum,
                stockInitial, stockSecurite, delaiReapprovisionnement, typeArticle,
                stockAlerte, responsable, actif
            ]
        );

        return { id: result.insertId, ...articleData };
    }

    static async update(id, articleData) {
        const {
            designation, categorie, prixUnitaire, quantiteStock,
            seuilMinimum, stockInitial, stockSecurite, 
            delaiReapprovisionnement, typeArticle,
            stockAlerte, responsable, actif
        } = articleData;

        await db.query(
            `UPDATE articles SET 
                designation = ?, categorie = ?, prixUnitaire = ?, quantiteStock = ?, 
                seuilMinimum = ?, stockInitial = ?, stockSecurite = ?, 
                delaiReapprovisionnement = ?, typeArticle = ?, stockAlerte = ?, 
                responsable = ?, actif = ? 
            WHERE id = ?`,
            [
                designation, categorie, prixUnitaire, quantiteStock, seuilMinimum,
                stockInitial, stockSecurite, delaiReapprovisionnement, typeArticle,
                stockAlerte, responsable, actif, id
            ]
        );

        return { id, ...articleData };
    }

    static async delete(id) {
        await db.query('DELETE FROM articles WHERE id = ?', [id]);
        return true;
    }

    static async getCategories() {
        const [rows] = await db.query('SELECT DISTINCT categorie FROM articles WHERE actif = 1');
        return rows.map(row => row.categorie);
    }

    static async getActiveArticles() {
        const [rows] = await db.query(
            'SELECT id, designation FROM articles WHERE actif = 1 ORDER BY designation'
        );
        return rows;
    }

    static async getForVenteForm() {
        const [rows] = await db.query(
            `SELECT id, designation, prixUnitaire, quantiteStock 
             FROM articles 
             WHERE actif = 1 
             ORDER BY designation`
        );
        return rows;
    }

    static async updateStockAfterSale(articleId, quantity) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [current] = await connection.query(
                'SELECT quantiteStock FROM articles WHERE id = ? FOR UPDATE', 
                [articleId]
            );
            
            if (current.length === 0) {
                throw new Error('Article not found');
            }
            
            const currentStock = current[0].quantiteStock;
            
            if (currentStock < quantity) {
                throw new Error('Insufficient stock');
            }
            
            await connection.query(
                'UPDATE articles SET quantiteStock = quantiteStock - ? WHERE id = ?',
                [quantity, articleId]
            );
            
            await connection.commit();
            
            return { 
                newStock: currentStock - quantity,
                articleId 
            };
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }

}

module.exports = Article;