import React, { useState, useEffect, useRef } from 'react';
import Sidebar from "../Sidebar/Sidebar";
import { FaEdit, FaTrash, FaPlus, FaMinus, FaSave, FaTimes, FaPrint, FaFileExport, FaSearch } from 'react-icons/fa';
import { useReactToPrint } from 'react-to-print';
import * as XLSX from 'xlsx';
import "./Devis.css";
import {
  getAllDevis,
  getDevisById,
  createDevis,
  updateDevis,
  deleteDevis,
  getClients,
  getProspects,
  getArticles,
  transferToVente
} from "../../services/api";

const DevisForm = ({ devis, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    client_id: '',
    prospect_id: '',
    payment_mode: 'CASH',
    items: [{ article_id: '', designation: '', description: '', quantity: 1, unit_price: 0 }]
  });
  
  const [clients, setClients] = useState([]);
  const [prospects, setProspects] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientsRes, prospectsRes, articlesRes] = await Promise.all([
          getClients(),
          getProspects(),
          getArticles()
        ]);
        
        setClients(clientsRes.data || []);
        setProspects(prospectsRes.data || []);
        setArticles(articlesRes.data || []);
        setDataLoaded(true);
      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
        setError('Échec du chargement des données requises. Veuillez réessayer.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  useEffect(() => {
    if (devis && dataLoaded) {
      setFormData({
        date: devis.date.split('T')[0],
        client_id: devis.client_id || '',
        prospect_id: devis.prospect_id || '',
        payment_mode: devis.payment_mode,
        items: devis.items.map(item => ({
          article_id: item.article_id || '',
          designation: item.designation || '',
          description: item.description || '',
          quantity: item.quantity || 1,
          unit_price: item.unit_price || 0
        }))
      });
    }
  }, [devis, dataLoaded]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'client_id') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        prospect_id: ''
      }));
    } else if (name === 'prospect_id') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        client_id: ''
      }));
    } else {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value
      }));
    }
  };

  const handleItemChange = (index, e) => {
    const { name, value } = e.target;
    const newItems = [...formData.items];
    if (name === 'article_id') {
      const selectedArticle = articles.find(a => a.id === parseInt(value));
      newItems[index] = { 
        ...newItems[index], 
        [name]: value,
        unit_price: selectedArticle ? selectedArticle.price : 0,
        designation: selectedArticle ? selectedArticle.designation : '',
        description: selectedArticle ? selectedArticle.description || '' : ''
      };
    } else if (name === 'quantity' || name === 'unit_price') {
      newItems[index] = { 
        ...newItems[index], 
        [name]: parseFloat(value) || 0 
      };
    } else {
      newItems[index] = { 
        ...newItems[index], 
        [name]: value 
      };
    }
    
    setFormData(prev => ({ ...prev, items: newItems }));
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { article_id: '', designation: '', description: '', quantity: 1, unit_price: 0 }]
    }));
  };

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      const newItems = formData.items.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, items: newItems }));
    }
  };

  const calculateTotal = () => {
    return formData.items.reduce((total, item) => {
      return total + (item.quantity * item.unit_price);
    }, 0).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (!formData.client_id && !formData.prospect_id) {
      setError('Veuillez sélectionner un client ou un prospect');
      return;
    }
    
    if (formData.items.some(item => !item.article_id)) {
      setError('Veuillez sélectionner un article pour tous les éléments');
      return;
    }
    
    try {
      const dataToSend = {
        ...formData,
        client_id: formData.client_id ? parseInt(formData.client_id) : null,
        prospect_id: formData.prospect_id ? parseInt(formData.prospect_id) : null,
        items: formData.items.map(item => ({
          ...item,
          article_id: parseInt(item.article_id),
          quantity: parseInt(item.quantity),
          unit_price: parseFloat(item.unit_price)
        }))
      };
      
      if (devis) {
        await updateDevis(devis.id, dataToSend);
      } else {
        await createDevis(dataToSend);
      }
      onSave();
    } catch (err) {
      console.error('Erreur lors de l\'enregistrement du devis:', err);
      setError(err.response?.data?.message || err.message || 'Échec de l\'enregistrement du devis');
    }
  };

  if (loading) {
    return <div className="loading">Chargement des données...</div>;
  }

  if (error && !loading) {
    return (
      <div className="error-alert">
        {error}
        <button onClick={() => window.location.reload()} className="retry-button">
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="devis-form">
      {error && <div className="error-alert">{error}</div>}

      <div className="form-row">
        <div className="form-group">
          <label>Date</label>
          <input
            type="date"
            name="date"
            value={formData.date || ''}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>Mode de paiement</label>
          <select
            name="payment_mode"
            value={formData.payment_mode || 'CASH'}
            onChange={handleChange}
            required
            className="form-select"
          >
            <option value="CASH">Espèces</option>
            <option value="CHECK">Chèque</option>
            <option value="CREDIT_CARD">Carte de crédit</option>
            <option value="BANK_TRANSFER">Virement bancaire</option>
            <option value="OTHER">Autre</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Client</label>
          <select
            name="client_id"
            value={formData.client_id || ''}
            onChange={handleChange}
            className="form-select"
          >
            <option value="">Sélectionner un client</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>
                {client.nom} {client.prenom || ''}
              </option>
            ))}
          </select>
          {clients.length === 0 && (
            <div className="small-error">Aucun client disponible</div>
          )}
        </div>

        <div className="form-group">
          <label>Prospect</label>
          <select
            name="prospect_id"
            value={formData.prospect_id || ''}
            onChange={handleChange}
            className="form-select"
          >
            <option value="">Sélectionner un prospect</option>
            {prospects.map(prospect => (
              <option key={prospect.id} value={prospect.id}>
                {prospect.nomProspect}
              </option>
            ))}
          </select>
          {prospects.length === 0 && (
            <div className="small-error">Aucun prospect disponible</div>
          )}
        </div>
      </div>

      <div className="items-section">
        <h3>Articles</h3>
        {formData.items.map((item, index) => (
          <div key={index} className="item-row">
            <div className="form-group">
              <label>Article</label>
              <select
                name="article_id"
                value={item.article_id || ''}
                onChange={(e) => handleItemChange(index, e)}
                required
                className="form-select"
              >
                <option value="">Sélectionner un article</option>
                {articles.map(article => (
                  <option key={article.id} value={article.id}>
                    {article.designation} ({article.reference})
                  </option>
                ))}
              </select>
              {articles.length === 0 && (
                <div className="small-error">Aucun article disponible</div>
              )}
            </div>

            <div className="form-group">
              <label>Désignation</label>
              <input
                type="text"
                name="designation"
                value={item.designation || ''}
                onChange={(e) => handleItemChange(index, e)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <input
                type="text"
                name="description"
                value={item.description || ''}
                onChange={(e) => handleItemChange(index, e)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Quantité</label>
              <input
                type="number"
                name="quantity"
                min="1"
                value={item.quantity || 1}
                onChange={(e) => handleItemChange(index, e)}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Prix unitaire</label>
              <input
                type="number"
                name="unit_price"
                min="0"
                step="0.01"
                value={item.unit_price || 0}
                onChange={(e) => handleItemChange(index, e)}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Total</label>
              <span className="item-total">
                {((item.quantity || 1) * (item.unit_price || 0)).toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              className="remove-item-btn"
              onClick={() => removeItem(index)}
              disabled={formData.items.length <= 1}
            >
              <FaMinus />
            </button>
          </div>
        ))}

        <button type="button" className="add-item-btn" onClick={addItem}>
          <FaPlus /> Ajouter un article
        </button>
      </div>

      <div className="total-section">
        <h3>Total: {calculateTotal()}</h3>
      </div>

      <div className="form-actions">
        <button type="submit" className="save-btn">
          <FaSave /> {devis ? 'Mettre à jour' : 'Enregistrer'}
        </button>
        <button type="button" className="cancel-btn" onClick={onCancel}>
          <FaTimes /> Annuler
        </button>
      </div>
    </form>
  );
};

const DevisPage = () => {
  const [devisList, setDevisList] = useState([]);
  const [filteredDevis, setFilteredDevis] = useState([]);
  const [currentDevis, setCurrentDevis] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const printRef = useRef();

  useEffect(() => {
    fetchDevis();
  }, []);

  useEffect(() => {
    const results = devisList.filter(devis => 
      (devis.client_name && devis.client_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (devis.prospect_name && devis.prospect_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (devis.devis_number && devis.devis_number.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredDevis(results);
  }, [searchTerm, devisList]);

  const fetchDevis = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllDevis();
      const data = response.data || [];
      setDevisList(data);
      setFilteredDevis(data);
      setLoading(false);
    } catch (err) {
      console.error('Erreur lors de la récupération des devis:', err);
      setError('Échec du chargement des devis. Veuillez réessayer.');
      setLoading(false);
    }
  };

  const handleEdit = (devis) => {
    setCurrentDevis(devis);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce devis ?')) {
      try {
        await deleteDevis(id);
        fetchDevis();
      } catch (err) {
        console.error('Erreur lors de la suppression du devis:', err);
        setError(err.response?.data?.message || 'Échec de la suppression du devis');
      }
    }
  };

  const handleSave = () => {
    setShowForm(false);
    setCurrentDevis(null);
    fetchDevis();
  };

  const handleCancel = () => {
    setShowForm(false);
    setCurrentDevis(null);
  };

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    pageStyle: `
      @page { size: A4 landscape; }
      @media print {
        body { -webkit-print-color-adjust: exact; }
        table { width: 100%; border-collapse: collapse; }
        th { background-color: #16a085 !important; color: white !important; }
        .no-print { display: none; }
      }
    `
  });

  const handlePrintSingleDevis = (devis) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Devis ${devis.devis_number}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #16a085; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #16a085; color: white; }
            .total { font-weight: bold; text-align: right; margin-top: 20px; }
            .header { display: flex; justify-content: space-between; margin-bottom: 20px; }
            .company-info { text-align: right; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1>Devis ${devis.devis_number}</h1>
              <p>Date: ${new Date(devis.date).toLocaleDateString()}</p>
              <p>Client/Prospect: ${devis.client_name || devis.prospect_name}</p>
              <p>Mode de paiement: ${devis.payment_mode}</p>
            </div>
            <div class="company-info">
              <h2>ISCT-GROUP</h2>
              <p>Adresse: 5 AOUT NASRIA</p>
              <p>Téléphone: 01 23 45 67 89</p>
              <p>Email: contact@entreprise.com</p>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Référence</th>
                <th>Désignation</th>
                <th>Description</th>
                <th>Quantité</th>
                <th>Prix unitaire</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${devis.items.map(item => `
                <tr>
                  <td>${item.article_id}</td>
                  <td>${item.designation}</td>
                  <td>${item.description}</td>
                  <td>${item.quantity}</td>
                  <td>${Number(item.unit_price || 0).toFixed(2)} DT</td>
                  <td>${(Number(item.quantity || 0) * Number(item.unit_price || 0)).toFixed(2)} DT</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="total">
            <p>Total HT: ${devis.items.reduce((total, item) => total + (Number(item.quantity || 0) * Number(item.unit_price || 0)), 0).toFixed(2)} DT</p>
            <p>TVA (20%): ${(devis.items.reduce((total, item) => total + (Number(item.quantity || 0) * Number(item.unit_price || 0)), 0) * 0.2).toFixed(2)} DT</p>
            <p>Total TTC: ${(devis.items.reduce((total, item) => total + (Number(item.quantity || 0) * Number(item.unit_price || 0)), 0) * 1.2).toFixed(2)} DT</p>
          </div>
          
          <div style="margin-top: 40px; text-align: center;">
            <p>Signature</p>
            <div style="height: 50px; border-top: 1px solid #000; width: 300px; margin: 20px auto;"></div>
          </div>
          
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
                window.close();
              }, 100);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredDevis.map(devis => ({
      'Numéro de devis': devis.devis_number,
      'Date': new Date(devis.date).toLocaleDateString(),
      'Client/Prospect': devis.client_name || devis.prospect_name,
      'Mode de paiement': devis.payment_mode,
      'Total': devis.items?.reduce((total, item) => total + (item.quantity * item.unit_price), 0).toFixed(2),
      'Statut': devis.statut
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Devis");
    XLSX.writeFile(workbook, "export_devis.xlsx");
  };

  const handleTransferToVente = async (devisId) => {
    try {
      await transferToVente(devisId);
      window.location.href = `/VentePage?fromDevis=${devisId}`;
    } catch (err) {
      console.error('Erreur lors du transfert vers vente:', err);
      setError(err.response?.data?.message || 'Échec du transfert vers vente');
    }
  };

  return (
    <div className="page-container">
      <Sidebar/>
      <div className="content-container">
        <div className="devis-page">
          <div className="page-header">
            <h1>Gestion des Devis</h1>
            <div className="action-buttons">
              <button
                onClick={() => setShowForm(true)}
                className="add-devis-btn"
                disabled={showForm}
              >
                <FaPlus /> Nouveau Devis
              </button>
              <div className="search-container">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Rechercher par client, prospect ou numéro de devis"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>
              <button onClick={handleExportExcel} className="export-btn">
                <FaFileExport /> Exporter
              </button>
            </div>
          </div>

          {error && !loading && (
            <div className="error-alert">
              {error}
              <button onClick={fetchDevis} className="retry-button">
                Réessayer
              </button>
            </div>
          )}

          <div className="devis-content">
            {showForm && (
              <div className="form-container">
                <DevisForm
                  devis={currentDevis}
                  onSave={handleSave}
                  onCancel={handleCancel}
                />
              </div>
            )}

            <div className={`table-container ${showForm ? 'with-form' : ''}`}>
              {loading ? (
                <div className="loading">Chargement des devis...</div>
              ) : filteredDevis.length === 0 ? (
                <div className="no-data">
                  Aucun devis trouvé. {!showForm && (
                    <button 
                      onClick={() => setShowForm(true)}
                      className="add-devis-btn-inline"
                    >
                      <FaPlus /> Créer un nouveau
                    </button>
                  )}
                </div>
              ) : (
                <div ref={printRef}>
                  <table className="devis-table">
                    <thead>
                      <tr>
                        <th>Numéro de devis</th>
                        <th>Date</th>
                        <th>Client/Prospect</th>
                        <th>Mode de paiement</th>
                        <th>Total</th>
                        <th>Statut</th>
                        <th className="no-print">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDevis.map(devis => (
                        <tr key={devis.id}>
                          <td>{devis.devis_number}</td>
                          <td>{new Date(devis.date).toLocaleDateString()}</td>
                          <td>{devis.client_name || devis.prospect_name}</td>
                          <td>{devis.payment_mode}</td>
                          <td>
                            {devis.items?.reduce((total, item) => 
                              total + (item.quantity * item.unit_price), 0
                            ).toFixed(2)} DT
                          </td>
                          <td>
                            <span className={`status-badge status-${devis.statut?.toLowerCase()}`}>
                              {devis.statut}
                            </span>
                          </td>
                          <td className="actions no-print">
                            <button 
                              onClick={() => handleEdit(devis)}
                              className="action-button edit-button"
                              title="Modifier"
                            >
                              <FaEdit />
                            </button>
                            <button 
                              onClick={() => handleDelete(devis.id)}
                              className="action-button delete-button"
                              title="Supprimer"
                            >
                              <FaTrash />
                            </button>
                            <button 
                              onClick={() => handlePrintSingleDevis(devis)}
                              className="action-button print-button"
                              title="Imprimer"
                            >
                              <FaPrint />
                            </button>
                            <button 
                              onClick={() => handleTransferToVente(devis.id)}
                              className="action-button transfer-button"
                              title="Convertir en vente"
                            >
                              <FaFileExport />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DevisPage;