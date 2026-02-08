exports.validateDevis = (req, res, next) => {
    const { payment_mode, items } = req.body;
    
    const validPaymentModes = ['CASH', 'CHECK', 'CREDIT_CARD', 'BANK_TRANSFER', 'OTHER'];
    if (!payment_mode || !validPaymentModes.includes(payment_mode)) {
        return res.status(400).json({ message: 'Invalid payment mode' });
    }
    
    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'At least one item is required' });
    }
    
    for (const item of items) {
        if (!item.article_id || !item.quantity || !item.unit_price) {
            return res.status(400).json({ message: 'Each item must have article_id, quantity, and unit_price' });
        }
        
        if (isNaN(item.quantity) || item.quantity <= 0) {
            return res.status(400).json({ message: 'Quantity must be a positive number' });
        }
        
        if (isNaN(item.unit_price) || item.unit_price <= 0) {
            return res.status(400).json({ message: 'Unit price must be a positive number' });
        }
    }
    
    next();
};