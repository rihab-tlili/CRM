const db = require('../config/db');

class Ventes {
    static async obtenirParIds(ids) {
        const [ventes] = await db.query('SELECT * FROM ventes WHERE id IN (?)', [ids]);
        return ventes;
    }

    static async obtenirParClient(clientId) {
        const [ventes] = await db.query('SELECT * FROM ventes WHERE client_id = ?', [clientId]);
        return ventes;
    }
}

module.exports = Ventes;