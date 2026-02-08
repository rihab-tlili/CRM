import React, { useState, useEffect } from "react";
import Sidebar from "../Sidebar/Sidebar";
import RobotGreeter from '../RobotGreeter/RobotGreeter';
import { FaEdit, FaTrash, FaSearch, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import "./Articles.css";
import { 
  getArticles, 
  getArticleCategories,
  createArticle,
  updateArticle,
  deleteArticle 
} from "../../services/api";

const ArticlePage = () => {
  const [articles, setArticles] = useState([]);
  const [form, setForm] = useState({
    designation: "",
    categorie: "",
    prixUnitaire: "",
    quantiteStock: "",
    seuilMinimum: "",
    stockInitial: null,
    stockSecurite: "",
    delaiReapprovisionnement: "",
    typeArticle: "unité",
    stockAlerte: "",
    responsable: "",
    actif: true
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tous");
  const [categories, setCategories] = useState(["Tous"]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const rowsPerPage = 6;
  const [editId, setEditId] = useState(null);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const response = await getArticles(searchTerm, selectedCategory, currentPage);
      setArticles(response.data.articles || []);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch articles:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await getArticleCategories();
      setCategories(["Tous", ...(response.data || [])]);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      setCategories(["Tous"]);
    }
  };

  useEffect(() => {
    fetchArticles();
    fetchCategories();
  }, [currentPage, searchTerm, selectedCategory]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const articleData = {
        ...form,
        prixUnitaire: parseFloat(form.prixUnitaire),
        quantiteStock: parseInt(form.quantiteStock),
        seuilMinimum: parseInt(form.seuilMinimum),
        stockInitial: form.stockInitial ? parseInt(form.stockInitial) : null,
        stockSecurite: parseInt(form.stockSecurite),
        stockAlerte: parseInt(form.stockAlerte),
        delaiReapprovisionnement: parseInt(form.delaiReapprovisionnement)
      };

      if (editId) {
        await updateArticle(editId, articleData);
      } else {
        await createArticle(articleData);
      }

      fetchArticles();
      resetForm();
    } catch (err) {
      console.error('Failed to save article:', err);
    }
  };

  const resetForm = () => {
    setForm({
      designation: "",
      categorie: "",
      prixUnitaire: "",
      quantiteStock: "",
      seuilMinimum: "",
      stockInitial: null,
      stockSecurite: "",
      delaiReapprovisionnement: "",
      typeArticle: "unité",
      stockAlerte: "",
      responsable: "",
      actif: true
    });
    setEditId(null);
  };

  const handleEdit = (article) => {
    setForm({
      designation: article.designation,
      categorie: article.categorie,
      prixUnitaire: article.prixUnitaire,
      quantiteStock: article.quantiteStock,
      seuilMinimum: article.seuilMinimum,
      stockInitial: article.stockInitial || null,
      stockSecurite: article.stockSecurite,
      delaiReapprovisionnement: article.delaiReapprovisionnement,
      typeArticle: article.typeArticle,
      stockAlerte: article.stockAlerte,
      responsable: article.responsable,
      actif: article.actif
    });
    setEditId(article._id || article.id);
  };
  
  const handleDelete = async (id) => {
    try {
      await deleteArticle(id);
      fetchArticles();
    } catch (err) {
      console.error('Failed to delete article:', err);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="page-container">
      <Sidebar />
      <div className="content">
        <div className="form-and-table-container">
          <form className="form-container" onSubmit={handleSubmit}>
            <h2>{editId ? 'Modifier' : 'Ajouter'} un Article</h2>
            
            <div className="input-row">
              <div className="input-group">
                <label>Désignation</label>
                <input 
                  className="form-input"
                  name="designation" 
                  value={form.designation} 
                  onChange={handleChange} 
                  required
                />
              </div>
              
              <div className="input-group">
                <label>Catégorie</label>
                <select 
                  className="form-select"
                  name="categorie" 
                  value={form.categorie} 
                  onChange={handleChange} 
                  required
                >
                  <option value="">Sélectionner</option>
                  {categories.filter(cat => cat !== "Tous").map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="input-row">
              <div className="input-group">
                <label>Prix Unitaire (DH)</label>
                <input 
                  className="form-input"
                  type="number" 
                  step="0.01"
                  name="prixUnitaire" 
                  value={form.prixUnitaire} 
                  onChange={handleChange} 
                  required
                />
              </div>
              
              <div className="input-group">
                <label>Type d'article</label>
                <select 
                  className="form-select"
                  name="typeArticle" 
                  value={form.typeArticle} 
                  onChange={handleChange} 
                  required
                >
                  <option value="unité">Unité</option>
                  <option value="kg">Kilogramme</option>
                  <option value="litre">Litre</option>
                  <option value="mètre">Mètre</option>
                  <option value="paquet">Paquet</option>
                  <option value="carton">Carton</option>
                </select>
              </div>
            </div>
            
            <div className="input-row">
              <div className="input-group">
                <label>Stock Initial</label>
                <input 
                  className="form-input"
                  type="number" 
                  name="stockInitial" 
                  value={form.stockInitial || ''} 
                  onChange={handleChange}
                />
              </div>
              
              <div className="input-group">
                <label>Quantité en Stock</label>
                <input 
                  className="form-input"
                  type="number" 
                  name="quantiteStock" 
                  value={form.quantiteStock} 
                  onChange={handleChange} 
                  required
                />
              </div>
            </div>
            
            <div className="input-row">
              <div className="input-group">
                <label>Seuil Minimum</label>
                <input 
                  className="form-input"
                  type="number" 
                  name="seuilMinimum" 
                  value={form.seuilMinimum} 
                  onChange={handleChange} 
                  required
                />
              </div>
              
              <div className="input-group">
                <label>Stock de Sécurité</label>
                <input 
                  className="form-input"
                  type="number" 
                  name="stockSecurite" 
                  value={form.stockSecurite} 
                  onChange={handleChange} 
                  required
                />
              </div>
            </div>
            
            <div className="input-row">
              <div className="input-group">
                <label>Stock d'Alerte</label>
                <input 
                  className="form-input"
                  type="number" 
                  name="stockAlerte" 
                  value={form.stockAlerte} 
                  onChange={handleChange} 
                  required
                />
              </div>
              
              <div className="input-group">
                <label>Délai d'approvisionnement</label>
                <input 
                  className="form-input"
                  type="number" 
                  name="delaiReapprovisionnement" 
                  value={form.delaiReapprovisionnement} 
                  onChange={handleChange} 
                  required
                />
              </div>
            </div>

            <div className="input-row">
              <div className="checkbox-group">
                <input 
                  type="checkbox" 
                  id="actif"
                  name="actif" 
                  checked={form.actif} 
                  onChange={handleChange} 
                />
                <label htmlFor="actif">Article actif</label>
              </div>
            </div>
            
            <button className="submit-button" type="submit">
              {editId ? 'Modifier' : 'Ajouter'}
            </button>
            {editId && (
              <button 
                className="cancel-button"
                type="button" 
                onClick={resetForm}
              >
                Annuler
              </button>
            )}
          </form>

          <div className="table-container">
            <div className="search-and-filter-container">
              <div className="search-container">
                <FaSearch />
                <input 
                  className="search-input"
                  type="text" 
                  placeholder="Rechercher par désignation..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              
              <div className="filter-group">
                <div className="category-filter">
                  <label>Catégorie:</label>
                  <select 
                    className="form-select"
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <table className="articles-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Désignation</th>
                  <th>Catégorie</th>
                  <th>Prix (DH)</th>
                  <th>Stock</th>
                  <th>Type</th>
                  <th>Seuil Min</th>
                  <th>Stock Sec</th>
                  <th>Stock Alert</th>
                  <th>Délai Réap</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="13" className="loading-cell">
                      Chargement en cours...
                    </td>
                  </tr>
                ) : articles.length > 0 ? (
                  articles.map(article => (
                    <tr key={article.id}>
                      <td>{article.id}</td>
                      <td>{article.designation}</td>
                      <td>{article.categorie}</td>
                      <td>{typeof article.prixUnitaire === 'number' ? article.prixUnitaire.toFixed(2) : parseFloat(article.prixUnitaire || 0).toFixed(2)}</td>
                      <td>{article.quantiteStock} {article.typeArticle}</td>
                      <td>{article.typeArticle}</td>
                      <td>{article.seuilMinimum}</td>
                      <td>{article.stockSecurite}</td>
                      <td>{article.stockAlerte}</td>
                      <td>{article.delaiReapprovisionnement} jours</td>
                      <td>
                        <span className={`status-indicator ${article.actif ? 'active' : 'inactive'}`}>
                          {article.actif ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="action-button edit-button" 
                          onClick={() => handleEdit(article)}
                        >
                          <FaEdit />
                        </button>
                        <button 
                          className="action-button delete-button" 
                          onClick={() => handleDelete(article.id)}
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="13" className="no-data">
                      Aucun article trouvé
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            
            {totalPages > 1 && (
              <div className="pagination-container">
                <button 
                  className="pagination-button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <FaArrowLeft />
                </button>
                
                <span className="page-info">
                  Page {currentPage} sur {totalPages}
                </span>
                
                <button 
                  className="pagination-button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <FaArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <RobotGreeter/>
    </div>
  );
};

export default ArticlePage;