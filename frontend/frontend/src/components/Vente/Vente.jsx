import React, { useState, useEffect } from "react";
import Sidebar from "../Sidebar/Sidebar";
import RobotGreeter from "./RobotGreeter";
import { FaEdit, FaTrash, FaChevronLeft, FaChevronRight, FaSearch, FaPrint, FaFileInvoice } from 'react-icons/fa';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./Vente.css";
import {
  getVentes,
  getArticles,
  getClients,
  getProspects,
  createVente,
  updateVente,
  deleteVente
} from "../../services/api";

const VentePage = () => {
  const [ventes, setVentes] = useState([]);
  const [articles, setArticles] = useState([]);
  const [clients, setClients] = useState([]);
  const [prospects, setProspects] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(6);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchClient, setSearchClient] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [selectedArticleDesignation, setSelectedArticleDesignation] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [tvaRate, setTvaRate] = useState(20);
  const [devisItems, setDevisItems] = useState([]);

  const [form, setForm] = useState({
    article_id: "",
    clientType: "client",
    client_id: "",
    prospect_id: "",
    date_vente: new Date().toISOString().slice(0, 16),
    quantite: "",
    prix_unitaire: "",
    prix_total: "",
    mode_paiement: "Espèce",
    statut: "Complété",
    volume: "",
    responsable: "",
    point_de_vente: ""
  });

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const fromDevis = searchParams.get('fromDevis');
    
    if (fromDevis) {
      fetchDevisItems(fromDevis);
    }
  }, [window.location.search]);

  const fetchDevisItems = async (devisId) => {
    try {
      setIsLoading(true);
      const response = await getVentes(); // You might need a specific endpoint for devis items
      // Add your devis items fetching logic here
      toast.success("Devis transféré avec succès! Veuillez compléter les informations manquantes.");
    } catch (err) {
      console.error("Error fetching devis:", err);
      toast.error("Erreur lors du transfert du devis");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddDevisItem = (item) => {
    setForm(prev => ({
      ...prev,
      article_id: item.article_id,
      quantite: item.quantity,
      prix_unitaire: item.unit_price,
      prix_total: (item.quantity * item.unit_price).toFixed(2)
    }));
    
    const article = articles.find(a => a.id == item.article_id);
    if (article) {
      setSelectedArticleDesignation(article.designation || "");
    }
  };

  const groupVentesByClientAndDate = (ventesData) => {
    const grouped = {};
    
    ventesData.forEach(vente => {
      const date = new Date(vente.date_vente).toISOString().split('T')[0];
      const clientKey = vente.client_id ? `client_${vente.client_id}` : `prospect_${vente.prospect_id}`;
      const groupKey = `${clientKey}_${date}`;
      
      if (!grouped[groupKey]) {
        grouped[groupKey] = {
          id: groupKey,
          client_id: vente.client_id,
          prospect_id: vente.prospect_id,
          date: vente.date_vente,
          ventes: [],
          total: 0,
          count: 0,
          mode_paiement: vente.mode_paiement,
          statut: vente.statut
        };
      }
      
      grouped[groupKey].ventes.push(vente);
      grouped[groupKey].total += parseFloat(vente.prix_total) || 0;
      grouped[groupKey].count += 1;
    });
    
    return Object.values(grouped);
  };

  const validateForm = () => {
    const errors = {};
    let isValid = true;

    if (!form.article_id) {
      errors.article_id = "Article est requis";
      isValid = false;
    }

    if (form.clientType === "client" && !form.client_id) {
      errors.client_id = "Client est requis";
      isValid = false;
    }

    if (form.clientType === "prospect" && !form.prospect_id) {
      errors.prospect_id = "Prospect est requis";
      isValid = false;
    }

    if (!form.quantite || isNaN(form.quantite) || parseFloat(form.quantite) <= 0) {
      errors.quantite = "Quantité doit être un nombre supérieur à 0";
      isValid = false;
    }

    if (!form.prix_unitaire || isNaN(form.prix_unitaire) || parseFloat(form.prix_unitaire) <= 0) {
      errors.prix_unitaire = "Prix unitaire doit être un nombre supérieur à 0";
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [ventesRes, articlesRes, clientsRes, prospectsRes] = await Promise.all([
        getVentes(),
        getArticles(),
        getClients(),
        getProspects()
      ]);
      
      const articlesMap = {};
      const articlesData = articlesRes.data?.data?.articles || articlesRes.data?.articles || articlesRes.data || [];
      articlesData.forEach(article => {
        articlesMap[article.id] = article;
      });
      
      const ventesData = ventesRes.data?.data?.ventes || ventesRes.data?.ventes || ventesRes.data || [];
      const processedVentes = ventesData.map(vente => ({
        ...vente,
        prix_unitaire: parseFloat(vente.prix_unitaire) || 0,
        prix_total: parseFloat(vente.prix_total) || 0,
        articleDetails: articlesMap[vente.article_id] || null
      }));
      
      setVentes(processedVentes);
      setArticles(articlesData);
      setClients(clientsRes.data?.data?.clients || clientsRes.data?.clients || clientsRes.data || []);
      setProspects(prospectsRes.data?.data?.prospects || prospectsRes.data?.prospects || prospectsRes.data || []);
      
    } catch (err) {
      console.error("Error fetching data:", err);
      let errorMessage = "Erreur lors du chargement des données";
      if (err.response?.status === 429) {
        errorMessage = "Trop de requêtes. Veuillez patienter avant de réessayer.";
      } else {
        errorMessage = err.response?.data?.message || "Erreur lors du chargement des données";
      }
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "clientType") {
      setForm({
        ...form,
        clientType: value,
        client_id: value === "client" ? form.client_id : "",
        prospect_id: value === "prospect" ? form.prospect_id : ""
      });
      return;
    }
    
    const newForm = { ...form, [name]: value };
    
    if (name === "article_id") {
      const selectedArticle = articles.find(a => a.id == value);
      if (selectedArticle) {
        newForm.prix_unitaire = selectedArticle.prixUnitaire || selectedArticle.prix_unitaire || "";
        setSelectedArticleDesignation(selectedArticle.designation || "");
        
        if (formErrors.quantite) {
          setFormErrors(prev => ({ ...prev, quantite: null }));
        }
      }
    }
    
    if ((name === "quantite" || name === "prix_unitaire") && 
      newForm.quantite && newForm.prix_unitaire) {
      newForm.prix_total = (parseFloat(newForm.quantite) * parseFloat(newForm.prix_unitaire)).toFixed(2);
    }
  
    setForm(newForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setFormErrors({});
    
    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    try {
      const selectedArticle = articles.find(a => a.id == form.article_id);
      if (!selectedArticle) {
        toast.error("Article non trouvé");
        setIsLoading(false);
        return;
      }
      const requestedQuantity = parseFloat(form.quantite);
      const availableQuantity = parseFloat(selectedArticle.quantiteStock) || 0;
      
      if (requestedQuantity > availableQuantity) {
        setFormErrors(prev => ({
          ...prev,
          quantite: `Stock insuffisant. Disponible: ${availableQuantity}`
        }));
        toast.error(`Quantité insuffisante! Stock disponible: ${availableQuantity}`);
        setIsLoading(false);
        return;
      }

      const venteData = {
        article_id: parseInt(form.article_id),
        client_id: form.clientType === "client" ? parseInt(form.client_id) : null,
        prospect_id: form.clientType === "prospect" ? parseInt(form.prospect_id) : null,
        date_vente: form.date_vente,
        quantite: requestedQuantity,
        prix_unitaire: parseFloat(form.prix_unitaire),
        prix_total: parseFloat(form.prix_total || (requestedQuantity * parseFloat(form.prix_unitaire))),
        mode_paiement: form.mode_paiement,
        statut: form.statut,
        volume: form.volume || null,
        responsable: form.responsable || null,
        point_de_vente: form.point_de_vente || null
      };

      if (editingId) {
        await updateVente(editingId, venteData);
        toast.success("Vente mise à jour avec succès!");
      } else {
        await createVente(venteData);
        toast.success("Vente créée avec succès!");
      }

      await fetchData();
      resetForm();
      
    } catch (err) {
      console.error("Error:", err);
      let errorMessage = "Erreur lors de l'envoi des données";
      if (err.response) {
        if (err.response.status === 429) {
          errorMessage = "Trop de requêtes. Veuillez patienter avant de réessayer.";
        } else {
          errorMessage = err.response.data?.message || 
                        (editingId ? "Échec de la mise à jour" : "Échec de la création");
        }
      } else if (err.request) {
        errorMessage = "Pas de réponse du serveur";
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      article_id: "",
      clientType: "client",
      client_id: "",
      prospect_id: "",
      date_vente: new Date().toISOString().slice(0, 16),
      quantite: "",
      prix_unitaire: "",
      prix_total: "",
      mode_paiement: "Espèce",
      statut: "Complété",
      volume: "",
      responsable: "",
      point_de_vente: ""
    });
    setEditingId(null);
    setSelectedArticleDesignation("");
    setFormErrors({});
  };

  const handleEdit = (venteId) => {
    const venteToEdit = ventes.find(v => v.id.toString() === venteId.toString());
    if (venteToEdit) {
      const article = articles.find(a => a.id.toString() === venteToEdit.article_id.toString());
      setForm({
        article_id: venteToEdit.article_id,
        clientType: venteToEdit.client_id ? "client" : "prospect",
        client_id: venteToEdit.client_id || "",
        prospect_id: venteToEdit.prospect_id || "",
        date_vente: new Date(venteToEdit.date_vente).toISOString().slice(0, 16),
        quantite: venteToEdit.quantite,
        prix_unitaire: venteToEdit.prix_unitaire,
        prix_total: venteToEdit.prix_total,
        mode_paiement: venteToEdit.mode_paiement,
        statut: venteToEdit.statut,
        volume: venteToEdit.volume,
        responsable: venteToEdit.responsable,
        point_de_vente: venteToEdit.point_de_vente
      });
      setSelectedArticleDesignation(article?.designation || "");
      setEditingId(venteId);
      window.scrollTo(0, 0);
    } else {
      console.error("Vente not found with id:", venteId);
      toast.error("Vente non trouvée");
    }
  };

  const handleDelete = async (venteId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette vente?")) {
      return;
    }
    
    setIsLoading(true);
    try {
      await deleteVente(venteId);
      await fetchData();
      toast.success("Vente supprimée avec succès!");
    } catch (err) {
      console.error("Error deleting vente:", err);
      let errorMessage = "Échec de la suppression de la vente";
      if (err.response?.status === 429) {
        errorMessage = "Trop de requêtes. Veuillez patienter avant de réessayer.";
      } else {
        errorMessage = err.response?.data?.message || "Échec de la suppression de la vente";
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateFacture = (group) => {
    const client = group.client_id 
      ? clients.find(c => c.id == group.client_id) 
      : prospects.find(p => p.id == group.prospect_id);
    
    const factureWindow = window.open("", "_blank");
    
    const tvaAmount = group.total * (tvaRate / 100);
    const totalHT = group.total;
    const totalTTC = group.total + tvaAmount;
    
    factureWindow.document.write(`
      <html>
        <head>
          <title>Facture</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 20px;
              color: #333;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 20px;
              padding-bottom: 10px;
              border-bottom: 1px solid #eee;
            }
            .title {
              color: #333;
              font-size: 24px;
              margin: 0;
            }
            .date {
              color: #666;
              font-size: 14px;
            }
            .company {
              font-weight: bold;
              margin-bottom: 10px;
            }
            .client {
              margin: 15px 0;
              padding: 10px;
              background: #f5f5f5;
              border-radius: 4px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            th, td {
              padding: 10px;
              text-align: left;
              border-bottom: 1px solid #ddd;
            }
            th {
              background-color: #f8f9fa;
            }
            tr:last-child td {
              border-bottom: none;
            }
            .total {
              text-align: right;
              font-weight: bold;
              font-size: 18px;
              margin-top: 20px;
            }
            .footer {
              margin-top: 30px;
              padding-top: 10px;
              border-top: 1px solid #eee;
              text-align: center;
              color: #666;
            }
            .tva-info {
              margin-top: 10px;
              padding: 10px;
              background: #f5f5f5;
              border-radius: 4px;
              text-align: right;
            }
            @media print {
              button {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">Facture</h1>
            <div class="date">Date: ${new Date(group.date).toLocaleDateString()}</div>
          </div>
          
          <div class="company">Société: ISCT-GROUP</div>
          
          <div class="client">
            <strong>Client:</strong> ${client?.nom || client?.nomProspect || 'Non spécifié'}<br>
            <strong>Date:</strong> ${new Date(group.date).toLocaleDateString()}
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Article</th>
                <th>Quantité</th>
                <th>Prix unitaire</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${group.ventes.map(vente => {
                const article = articles.find(a => a.id == vente.article_id);
                return `
                  <tr>
                    <td>${article?.designation || 'Non spécifié'}</td>
                    <td>${vente.quantite}</td>
                    <td>${vente.prix_unitaire.toFixed(2)} DH</td>
                    <td>${vente.prix_total.toFixed(2)} DH</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
          
          <div class="tva-info">
            <div>Total HT: ${totalHT.toFixed(2)} DH</div>
            <div>TVA (${tvaRate}%): ${tvaAmount.toFixed(2)} DH</div>
          </div>
          
          <div class="total">
            Total TTC: ${totalTTC.toFixed(2)} DH
          </div>
          
          <div>
            <strong>Mode de paiement:</strong> ${group.mode_paiement || 'Non spécifié'}
          </div>
          
          <div class="footer">
            Merci pour votre confiance!
          </div>
          
          <button onclick="window.print()" style="
            margin: 10px 0;
            padding: 8px 16px;
            background: #2196F3;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
          ">
            Imprimer
          </button>
        </body>
      </html>
    `);
    factureWindow.document.close();
  };

  const filteredVentes = groupVentesByClientAndDate(
    ventes.filter(vente => {
      const article = articles.find(a => a.id == vente.article_id) || {};
      const client = clients.find(c => c.id == vente.client_id) || {};
      const prospect = prospects.find(p => p.id == vente.prospect_id) || {};
      
      const articleName = article?.designation || '';
      const clientName = client?.nom || '';
      const prospectName = prospect?.nomProspect || '';
      
      const matchesSearch = articleName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesClient = clientName.toLowerCase().includes(searchClient.toLowerCase()) || 
                           prospectName.toLowerCase().includes(searchClient.toLowerCase());
      
      return matchesSearch && matchesClient;
    })
  );

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredVentes.length / rowsPerPage)));
  const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
  
  const getStockStatus = (articleId) => {
    const article = articles.find(a => a.id == articleId);
    if (!article) return { text: "", isLow: false };
    
    const stock = parseFloat(article.quantiteStock) || 0;
    if (stock <= 0) return { text: "RUPTURE DE STOCK", isLow: true };
    if (stock < 5) return { text: `Stock faible: ${stock}`, isLow: true };
    return { text: `Stock: ${stock}`, isLow: false };
  };

  return (
    <div className="page-container">
      <Sidebar />
      <div className="content">
        <div className="form-and-table-container">
          <form className="form-container" onSubmit={handleSubmit}>
            <h2>{editingId ? "Modifier Vente" : "Ajouter une Vente"}</h2>

            {error && <div className="error-message">{error}</div>}

            {devisItems.length > 0 && (
              <div className="input-group">
                <label>Articles du Devis</label>
                <select
                  className="form-select"
                  onChange={(e) => {
                    const selectedItem = devisItems.find(item => item.article_id == e.target.value);
                    if (selectedItem) {
                      handleAddDevisItem(selectedItem);
                    }
                  }}
                >
                  <option value="">Sélectionner un article du devis</option>
                  {devisItems.map((item, index) => {
                    const article = articles.find(a => a.id == item.article_id);
                    return (
                      <option key={index} value={item.article_id}>
                        {article?.designation || 'Article'} - {item.quantity} x {item.unit_price} DH
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            <div className="input-group">
              <label>Article*</label>
              <select
                className="form-select"
                name="article_id"
                value={form.article_id}
                onChange={handleChange}
                required
              >
                <option value="">Sélectionner un article</option>
                {articles.map(article => {
                  const stockStatus = getStockStatus(article.id);
                  return (
                    <option key={article.id} value={article.id}>
                      {article.designation} ({stockStatus.text})
                    </option>
                  );
                })}
              </select>
              {formErrors.article_id && <div className="error-text">{formErrors.article_id}</div>}
              {form.article_id && (
                <div className="article-info">
                  Article sélectionné: {selectedArticleDesignation}
                  <br />
                  <span className={`stock-warning ${getStockStatus(form.article_id).isLow ? 'low-stock' : ''}`}>
                    {getStockStatus(form.article_id).text}
                  </span>
                </div>
              )}
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Type*</label>
                <select
                  className="form-select"
                  name="clientType"
                  value={form.clientType}
                  onChange={handleChange}
                  required
                >
                  <option value="client">Client</option>
                  <option value="prospect">Prospect</option>
                </select>
              </div>

              {form.clientType === "client" ? (
                <div className="input-group">
                  <label>Client*</label>
                  <select
                    className="form-select"
                    name="client_id"
                    value={form.client_id}
                    onChange={handleChange}
                    required={form.clientType === "client"}
                  >
                    <option value="">Sélectionner un client</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.nom}
                      </option>
                    ))}
                  </select>
                  {formErrors.client_id && <div className="error-text">{formErrors.client_id}</div>}
                </div>
              ) : (
                <div className="input-group">
                  <label>Prospect*</label>
                  <select
                    className="form-select"
                    name="prospect_id"
                    value={form.prospect_id}
                    onChange={handleChange}
                    required={form.clientType === "prospect"}
                  >
                    <option value="">Sélectionner un prospect</option>
                    {prospects.map(prospect => (
                      <option key={prospect.id} value={prospect.id}>
                        {prospect.nomProspect}
                      </option>
                    ))}
                  </select>
                  {formErrors.prospect_id && <div className="error-text">{formErrors.prospect_id}</div>}
                </div>
              )}
            </div>

            <div className="input-group">
              <label>Date Vente*</label>
              <input
                className="form-input"
                type="datetime-local"
                name="date_vente"
                value={form.date_vente}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Quantité*</label>
                <input
                  className="form-input"
                  type="number"
                  name="quantite"
                  value={form.quantite}
                  onChange={handleChange}
                  required
                  min="1"
                  step="0.01"
                />
                {formErrors.quantite && <div className="error-text">{formErrors.quantite}</div>}
                {form.article_id && (
                  <div className="stock-info">
                    <span className={`stock-warning ${getStockStatus(form.article_id).isLow ? 'low-stock' : ''}`}>
                      {getStockStatus(form.article_id).text}
                    </span>
                  </div>
                )}
              </div>

              <div className="input-group">
                <label>Prix Unitaire (DH)*</label>
                <input
                  className="form-input"
                  type="number"
                  step="0.01"
                  name="prix_unitaire"
                  value={form.prix_unitaire}
                  onChange={handleChange}
                  required
                  min="0"
                />
                {formErrors.prix_unitaire && <div className="error-text">{formErrors.prix_unitaire}</div>}
              </div>
            </div>

            <div className="input-group">
              <label>Prix Total (DH)</label>
              <input
                className="form-input"
                type="number"
                name="prix_total"
                value={form.prix_total}
                readOnly
              />
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Mode Paiement*</label>
                <select
                  className="form-select"
                  name="mode_paiement"
                  value={form.mode_paiement}
                  onChange={handleChange}
                  required
                >
                  <option value="Espèce">Espèce</option>
                  <option value="Carte Bancaire">Carte Bancaire</option>
                  <option value="Chèque">Chèque</option>
                  <option value="Virement">Virement</option>
                </select>
              </div>
              <div className="input-group">
                <label>Statut*</label>
                <select
                  className="form-select"
                  name="statut"
                  value={form.statut}
                  onChange={handleChange}
                  required
                >
                  <option value="Complété">Complété</option>
                  <option value="En attente">En attente</option>
                  <option value="Annulé">Annulé</option>
                </select>
              </div>
            </div>

            <div className="input-group">
              <label>TVA (%)</label>
              <input
                className="form-input"
                type="number"
                name="tvaRate"
                value={tvaRate}
                onChange={(e) => setTvaRate(parseFloat(e.target.value) || 0)}
                min="0"
                max="100"
                step="0.1"
              />
            </div>

            <div className="input-group">
              <label>Point de Vente</label>
              <input
                className="form-input"
                type="text"
                name="point_de_vente"
                value={form.point_de_vente}
                onChange={handleChange}
              />
            </div>

            <button className="submit-button" type="submit" disabled={isLoading}>
              {isLoading ? "En cours..." : editingId ? "Mettre à jour" : "Ajouter"}
            </button>
            {editingId && (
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
            <div className="search-container">
              <FaSearch color="#666" />
              <input
                className="search-input"
                type="text"
                placeholder="Rechercher par article..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <FaSearch color="#666" />
              <input
                className="search-input"
                type="text"
                placeholder="Rechercher par client/prospect..."
                value={searchClient}
                onChange={(e) => setSearchClient(e.target.value)}
              />
            </div>

            {isLoading ? (
              <div className="loading">Chargement des ventes...</div>
            ) : (
              <>
                <table className="ventes-table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Articles</th>
                      <th>Paiement</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVentes.length > 0 ? (
                      filteredVentes.slice(
                        (currentPage - 1) * rowsPerPage,
                        currentPage * rowsPerPage
                      ).map((group) => {
                        const client = group.client_id 
                          ? clients.find(c => c.id == group.client_id) 
                          : prospects.find(p => p.id == group.prospect_id);
                        
                        return (
                          <tr key={group.id}>
                            <td>{client?.nom || client?.nomProspect || 'N/A'}</td>
                            <td>{new Date(group.date).toLocaleString()}</td>
                            <td>{group.total.toFixed(2)} DH</td>
                            <td>{group.count} articles</td>
                            <td>{group.mode_paiement}</td>
                            <td>
                              <span className={`status-badge status-${group.statut?.toLowerCase().replace(' ', '-')}`}>
                                {group.statut}
                              </span>
                            </td>
                            <td>
                              <button 
                                className="action-button edit-button"
                                onClick={() => handleEdit(group.ventes[0].id)}
                                title="Modifier"
                              >
                                <FaEdit />
                              </button>
                              <button 
                                className="action-button delete-button"
                                onClick={() => handleDelete(group.ventes[0].id)}
                                title="Supprimer"
                              >
                                <FaTrash />
                              </button>
                              <button 
                                className="facture-button"
                                onClick={() => handleGenerateFacture(group)}
                                title="Générer Facture"
                              >
                                <FaFileInvoice />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="7" className="no-data">
                          {ventes.length === 0 ? 
                            "Aucune donnée disponible" : 
                            "Aucune vente trouvée avec ces critères"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {filteredVentes.length > rowsPerPage && (
                  <div className="pagination-container">
                    <button 
                      className="pagination-arrow"
                      onClick={prevPage} 
                      disabled={currentPage === 1}
                      title="Page précédente"
                    >
                      <FaChevronLeft />
                    </button>
                    
                    {Array.from({ length: Math.ceil(filteredVentes.length / rowsPerPage) }, (_, i) => i + 1).map(number => (
                      <button
                        key={number}
                        className={`page-button ${number === currentPage ? 'active' : ''}`}
                        onClick={() => paginate(number)}
                      >
                        {number}
                      </button>
                    ))}
                    
                    <button 
                      className="pagination-arrow"
                      onClick={nextPage} 
                      disabled={currentPage === Math.ceil(filteredVentes.length / rowsPerPage)}
                      title="Page suivante"
                    >
                      <FaChevronRight />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <RobotGreeter/>
    </div>
  );
};

export default VentePage;