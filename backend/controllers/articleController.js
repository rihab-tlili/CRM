const Article = require('../models/articleModel');

exports.getAllArticles = async (req, res) => {
    try {
        const { search = '', category = 'Tous', page = 1 } = req.query;
        const limit = 6;
        
        const articles = await Article.getAll(search, category, page, limit);
        const total = await Article.getCount(search, category);
        const totalPages = Math.ceil(total / limit);
        
        res.json({
            articles,
            pagination: {
                currentPage: parseInt(page),
                totalPages,
                totalItems: total
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getArticle = async (req, res) => {
    try {
        const article = await Article.getById(req.params.id);
        if (!article) {
            return res.status(404).json({ message: 'Article not found' });
        }
        res.json(article);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createArticle = async (req, res) => {
    try {
        const articleData = {
            actif: 1,
            quantiteStock: 0,
            ...req.body
        };
        
        const newArticle = await Article.create(articleData);
        res.status(201).json(newArticle);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.updateArticle = async (req, res) => {
    try {
        const updatedArticle = await Article.update(req.params.id, req.body);
        res.json(updatedArticle);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.deleteArticle = async (req, res) => {
    try {
        await Article.delete(req.params.id);
        res.json({ message: 'Article deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getArticleCategories = async (req, res) => {
    console.log("Fetching categories..."); // Debug log
    try {
        const categories = await Article.getCategories();
        console.log("Categories from DB:", categories); // Debug log
        
        if (!categories || categories.length === 0) {
            console.warn("No categories found in DB!");
            const fallbackCategories = ['Tous', 'DefaultCategory'];
            res.json(fallbackCategories);
            return;
        }

        const allCategories = ['Tous', ...categories];
        res.json(allCategories);
    } catch (err) {
        console.error("Error in getArticleCategories:", err); // Detailed error log
        res.status(500).json({ 
            error: true,
            message: "Failed to fetch categories",
            details: err.message 
        });
    }
};

exports.getArticlesForVente = async (req, res) => {
    try {
        const articles = await Article.getForVenteForm();
        res.json(articles);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
    
};
