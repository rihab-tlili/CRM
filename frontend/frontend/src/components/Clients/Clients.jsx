import React, { useState, useEffect } from "react";
import Sidebar from "../Sidebar/Sidebar";
import RobotGreeter from "../RobotGreeter/RobotGreeter";
import { FaEdit, FaTrash, FaChevronLeft, FaChevronRight, FaSearch, FaCrown } from 'react-icons/fa';
import "./Clients.css";
import { 
  getClients, 
  createClient, 
  updateClient, 
  deleteClient, 
  toggleVipStatus,
  searchClients 
} from "../../services/api";

const PageClients = () => {
  const [clients, setClients] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(6);
  const [filter, setFilter] = useState('all');
  
  const [form, setForm] = useState({
    nom: "",
    type: "Particulier",
    statut: "Prospect",
    secteur: "",
    telephone: "",
    email: "",
    adresse: "",
    ville: "",
    codePostal: "",
    commercial: "",
    source: "Site web",
    potentiel: "Moyen",
    chiffreAffaire: "",
    notes: "",
    actionprevoi: "",
    is_vip: false
  });

  const fetchClients = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getClients();
      setClients(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Échec de la récupération des clients");
      console.error("Erreur lors de la récupération des clients:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      if (editingId) {
        await updateClient(editingId, form);
      } else {
        await createClient(form);
      }
      await fetchClients();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Échec de l'enregistrement du client");
      console.error("Erreur lors de l'enregistrement du client:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (client) => {
    setForm(client);
    setEditingId(client.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce client ?")) {
      setIsLoading(true);
      try {
        await deleteClient(id);
        await fetchClients();
      } catch (err) {
        setError(err.response?.data?.message || "Échec de la suppression du client");
        console.error("Erreur lors de la suppression du client:", err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const toggleVip = async (clientId, currentStatus) => {
    if (window.confirm(`Voulez-vous ${currentStatus ? 'retirer' : 'ajouter'} le statut VIP pour ce client ?`)) {
      setIsLoading(true);
      try {
        await toggleVipStatus(clientId, !currentStatus);
        await fetchClients();
      } catch (err) {
        setError(err.response?.data?.message || "Échec de la mise à jour du statut VIP");
        console.error("Erreur lors de la mise à jour du statut VIP:", err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSearch = async (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    try {
      const response = await searchClients(term);
      setClients(response.data);
      setCurrentPage(1);
    } catch (err) {
      console.error("Erreur lors de la recherche des clients:", err);
      setClients(clients.filter(client =>
        client.nom.toLowerCase().includes(term.toLowerCase())
      ));
      setCurrentPage(1);
    }
  };

  const resetForm = () => {
    setForm({
      nom: "",
      type: "Particulier",
      statut: "Prospect",
      secteur: "",
      telephone: "",
      email: "",
      adresse: "",
      ville: "",
      codePostal: "",
      commercial: "",
      source: "Site web",
      potentiel: "Moyen",
      chiffreAffaire: "",
      notes: "",
      actionprevoi: "",
      is_vip: false
    });
    setEditingId(null);
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.nom.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    if (filter === 'vip') return matchesSearch && client.is_vip;
    if (filter === 'standard') return matchesSearch && !client.is_vip;
    
    return matchesSearch;
  });

  const indexOfLastClient = currentPage * rowsPerPage;
  const indexOfFirstClient = indexOfLastClient - rowsPerPage;
  const currentClients = filteredClients.slice(indexOfFirstClient, indexOfLastClient);
  const totalPages = Math.ceil(filteredClients.length / rowsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div className="page-container">
      <Sidebar />
      <div className="content">
        <div className="form-and-table-container">
          <form className="form-container" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="input-group">
                <label>Nom du client</label>
                <input 
                  className="form-input"
                  name="nom" 
                  value={form.nom} 
                  onChange={handleChange} 
                  required 
                  placeholder="Nom complet"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Statut</label>
                <select className="form-select" name="statut" value={form.statut} onChange={handleChange} required>
                  <option value="Actif">Actif</option>
                  <option value="Lead qualifié">Lead qualifié</option>
                  <option value="Client">Client</option>
                  <option value="Inactif">Inactif</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Téléphone</label>
                <input 
                  className="form-input"
                  type="tel"
                  name="telephone" 
                  value={form.telephone} 
                  onChange={handleChange} 
                  required
                  placeholder="+33 6 12 34 56 78"
                />
              </div>
              <div className="input-group">
                <label>Email</label>
                <input 
                  className="form-input"
                  type="email"
                  name="email" 
                  value={form.email} 
                  onChange={handleChange} 
                  required
                  placeholder="email@domaine.com"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Adresse</label>
                <input 
                  className="form-input"
                  name="adresse" 
                  value={form.adresse} 
                  onChange={handleChange} 
                  placeholder="Adresse postale"
                />
              </div>
              <div className="input-group">
                <label>Ville</label>
                <input 
                  className="form-input"
                  name="ville" 
                  value={form.ville} 
                  onChange={handleChange} 
                  placeholder="Ville"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Code postal</label>
                <input 
                  className="form-input"
                  name="codePostal" 
                  value={form.codePostal} 
                  onChange={handleChange} 
                  placeholder="Code postal"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Source</label>
                <select className="form-select" name="source" value={form.source} onChange={handleChange}>
                  <option value="Site web">Site web</option>
                  <option value="Réseaux sociaux">Réseaux sociaux</option>
                  <option value="Recommandation">Recommandation</option>
                  <option value="Salon">Salon professionnel</option>
                  <option value="Appel entrant">Appel entrant</option>
                  <option value="Email">Email</option>
                </select>
              </div>
              <div className="input-group">
                <label>Potentiel</label>
                <select className="form-select" name="potentiel" value={form.potentiel} onChange={handleChange}>
                  <option value="Élevé">Élevé</option>
                  <option value="Moyen">Moyen</option>
                  <option value="Faible">Faible</option>
                </select>
              </div>
            </div>

            {editingId && (
              <div className="form-row">
                <div className="input-group">
                  <label className="vip-checkbox">
                    <input
                      type="checkbox"
                      name="is_vip"
                      checked={form.is_vip}
                      onChange={handleChange}
                    />
                    <span>Client VIP</span>
                    <FaCrown color="#ff8f00" />
                  </label>
                </div>
              </div>
            )}

            <div className="input-group">
              <label>Notes</label>
              <textarea 
                className="form-textarea"
                name="notes" 
                value={form.notes} 
                onChange={handleChange} 
                placeholder="Informations supplémentaires"
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button className="submit-button" type="submit" disabled={isLoading}>
              {isLoading ? "Traitement..." : editingId ? "Mettre à jour" : "Ajouter"}
            </button>
          </form>

          <div className="table-container">
            <div className="search-container">
              <FaSearch color="#666" />
              <input
                className="search-input"
                type="text"
                placeholder="Rechercher par nom..."
                value={searchTerm}
                onChange={handleSearch}
              />
            </div>
            
            <div className="filter-container">
              <button 
                className={`filter-button ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                Tous les clients
              </button>
              <button 
                className={`vip-filter-button ${filter === 'vip' ? 'active' : ''}`}
                onClick={() => setFilter('vip')}
              >
                <FaCrown /> VIP
              </button>
              <button 
                className={`filter-button ${filter === 'standard' ? 'active' : ''}`}
                onClick={() => setFilter('standard')}
              >
                Standard
              </button>
            </div>

            {isLoading ? (
              <div className="loading">Chargement des clients...</div>
            ) : (
              <>
                <table className="clients-table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Statut</th>
                      <th>Contact</th>
                      <th>Localisation</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentClients.length > 0 ? (
                      currentClients.map((client) => (
                        <tr key={client.id} className={client.is_vip ? 'vip-row' : ''}>
                          <td>
                            <div className="client-name">
                              {client.nom}
                              {client.is_vip && (
                                <span className="vip-badge">
                                  <FaCrown /> VIP
                                </span>
                              )}
                            </div>
                            <div className="client-details">
                              {client.type} • {client.source}
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge status-${client.statut.replace(' ', '-').toLowerCase()}`}>
                              {client.statut}
                            </span>
                            <div className="potential-info">
                              Potentiel: {client.potentiel}
                            </div>
                          </td>
                          <td>
                            <div>{client.email || "-"}</div>
                            <div>{client.telephone || "-"}</div>
                          </td>
                          <td>
                            <div>{client.adresse || "-"}</div>
                            <div className="location-info">
                              {client.codePostal} {client.ville}
                            </div>
                          </td>
                          <td>
                            <button 
                              className="action-button edit-button" 
                              onClick={() => handleEdit(client)}
                              title="Modifier"
                              disabled={isLoading}
                            >
                              <FaEdit />
                            </button>
                            <button 
                              className="action-button delete-button" 
                              onClick={() => handleDelete(client.id)}
                              title="Supprimer"
                              disabled={isLoading}
                            >
                              <FaTrash />
                            </button>
                            <button 
                              className="action-button vip-button"
                              onClick={() => toggleVip(client.id, client.is_vip)}
                              title={client.is_vip ? "Retirer VIP" : "Définir VIP"}
                              disabled={isLoading}
                            >
                              <FaCrown />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="no-data">
                          Aucun client trouvé
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {filteredClients.length > rowsPerPage && (
                  <div className="pagination-container">
                    <button 
                      className="pagination-arrow"
                      onClick={prevPage} 
                      disabled={currentPage === 1}
                      title="Page précédente"
                    >
                      <FaChevronLeft />
                    </button>
                    
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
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
                      disabled={currentPage === totalPages}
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

export default PageClients;