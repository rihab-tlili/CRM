import React, { useState, useEffect } from "react";
import Sidebar from "../Sidebar/Sidebar";
import RobotGreeter from "../RobotGreeter/RobotGreeter";
import { FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import "./Prospects.css";
import { 
  getProspects, 
  getClients,
  createProspect,
  updateProspect,
  deleteProspect 
} from "../../services/api";

const ProspectPage = () => {
  const [prospects, setProspects] = useState([]);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredClients, setFilteredClients] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  
  const [form, setForm] = useState({
    nomProspect: "",
    domaineActivite: "",
    siteWeb: "",
    premierResponsable: "",
    adresse: "",
    modeProspection: "",
    date: new Date().toISOString().split('T')[0],
    nomContact: "",
    servicePropose: "",
    faisabilite: "",
    email: "",
    telephone: "",
    notes: "",
    statut: "Nouveau",
    clientId: null
  });

  const fetchProspects = async () => {
    try {
      setIsLoading(true);
      const response = await getProspects();
      const prospectsData = response.data?.data?.prospects || 
                          response.data?.prospects || 
                          response.data || 
                          [];
      setProspects(Array.isArray(prospectsData) ? prospectsData : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to fetch prospects");
      console.error("Fetch prospects error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await getClients();
      const clientsData = response.data?.data?.clients || 
                        response.data?.clients || 
                        response.data || 
                        [];
      setClients(Array.isArray(clientsData) ? clientsData : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to fetch clients");
      console.error("Fetch clients error:", err);
    }
  };

  useEffect(() => {
    fetchProspects();
    fetchClients();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    if (name === "nomProspect") {
      if (value.length > 0) {
        const filtered = clients.filter(client =>
          client.nom?.toLowerCase().includes(value.toLowerCase())
        );
        setFilteredClients(filtered);
        setShowSuggestions(true);
      } else {
        setShowSuggestions(false);
      }
    }
  };

  const handleSuggestionClick = (client) => {
    setForm(prev => ({
      ...prev,
      nomProspect: client.nom || "",
      email: client.email || "",
      statut: "Ancien",
      clientId: client.id || null
    }));
    setShowSuggestions(false);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.nomProspect) errors.nomProspect = "Nom prospect est requis";
    if (!form.email) errors.email = "Email est requis";
    if (!form.telephone) errors.telephone = "Téléphone est requis";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setIsLoading(true);
      const response = await createProspect(form);
      
      if (response.data) {
        const newProspect = response.data.data?.prospect || 
                           response.data.prospect || 
                           response.data;
        
        if (newProspect) {
          setProspects(prev => [...prev, newProspect]);
          resetForm();
          await fetchProspects();
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to create prospect");
      console.error("Create prospect error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      nomProspect: "",
      domaineActivite: "",
      siteWeb: "",
      premierResponsable: "",
      adresse: "",
      modeProspection: "",
      date: new Date().toISOString().split('T')[0],
      nomContact: "",
      servicePropose: "",
      faisabilite: "",
      email: "",
      telephone: "",
      notes: "",
      statut: "Nouveau",
      clientId: null
    });
    setFormErrors({});
  };

  const handleEdit = (prospect) => {
    setForm({
      ...prospect,
      clientId: prospect.clientId || null,
      id: prospect.id
    });
    setFormErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setIsLoading(true);
      const response = await updateProspect(form.id, form);
      
      if (response.data) {
        const updatedProspect = response.data.data?.prospect || 
                               response.data.prospect || 
                               response.data;
        
        if (updatedProspect) {
          setProspects(prev => 
            prev.map(p => p.id === form.id ? updatedProspect : p)
          );
          resetForm();
          await fetchProspects();
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update prospect");
      console.error("Update prospect error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce prospect ?")) {
      try {
        await deleteProspect(id);
        await fetchProspects();
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to delete prospect");
        console.error("Delete prospect error:", err);
      }
    }
  };

  const filteredProspects = Array.isArray(prospects)
    ? prospects.filter(prospect => {
        const name = prospect.nomProspect?.toLowerCase() || '';
        const term = searchTerm.toLowerCase();
        return name.includes(term);
      })
    : [];

  return (
    <div className="page-container">
      <Sidebar />
      <div className="content">
        <div className="form-and-table-container">
          <form className="form-container" onSubmit={form.id ? handleUpdate : handleSubmit}>
            <div className="form-row">
              <div className="input-group">
                <label>Nom Prospect</label>
                <input 
                  className="form-input"
                  name="nomProspect"
                  value={form.nomProspect} 
                  onChange={handleChange} 
                  required 
                  placeholder="Nom du prospect"
                  autoComplete="off"
                />
                {formErrors.nomProspect && <span className="error-text">{formErrors.nomProspect}</span>}
                {showSuggestions && filteredClients.length > 0 && (
                  <ul className="suggestions-list">
                    {filteredClients.map(client => (
                      <li 
                        key={client.id} 
                        className="suggestion-item"
                        onClick={() => handleSuggestionClick(client)}
                      >
                        {client.nom} ({client.email})
                      </li>
                    ))}
                  </ul>
                )}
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
                  placeholder="Adresse"
                />
              </div>
              <div className="input-group">
                <label>Source d'aquisition</label>
                <select 
                  className="form-select"
                  name="modeProspection" 
                  value={form.modeProspection} 
                  onChange={handleChange}
                >
                  <option value="">Sélectionner</option>
                  <option value="Site web">Site web</option>
                  <option value="Réseaux sociaux">Réseaux sociaux</option>
                  <option value="Recommandation">Recommandation</option>
                  <option value="Salon">Salon</option>
                  <option value="Appel entrant">Appel entrant</option>
                  <option value="Email">Email</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Date</label>
                <input
                  className="form-input"
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <label>Code Postal</label>
                <input 
                  className="form-input"
                  name="nomContact" 
                  value={form.nomContact} 
                  onChange={handleChange} 
                  placeholder="Nom du contact"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Priorité</label>
                <select 
                  className="form-select"
                  name="faisabilite" 
                  value={form.faisabilite} 
                  onChange={handleChange}
                >
                  <option value="">Sélectionner</option>
                  <option value="Élevée">Élevée</option>
                  <option value="Moyenne">Moyenne</option>
                  <option value="Faible">Faible</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Email</label>
                <input 
                  className="form-input"
                  type="email"
                  name="email" 
                  value={form.email} 
                  onChange={handleChange} 
                  required 
                  placeholder="Email"
                />
                {formErrors.email && <span className="error-text">{formErrors.email}</span>}
              </div>
              <div className="input-group">
                <label>Téléphone</label>
                <input 
                  className="form-input"
                  type="tel"
                  name="telephone" 
                  value={form.telephone} 
                  onChange={handleChange} 
                  required 
                  placeholder="Téléphone"
                />
                {formErrors.telephone && <span className="error-text">{formErrors.telephone}</span>}
              </div>
            </div>

            <div className="input-group">
              <label>Notes</label>
              <textarea 
                className="form-textarea"
                name="notes" 
                value={form.notes} 
                onChange={handleChange} 
                placeholder="Notes complémentaires"
              />
            </div>

            <button className="submit-button" type="submit" disabled={isLoading}>
              {isLoading ? "En cours..." : form.id ? "Mettre à jour" : "Ajouter"}
            </button>
            {form.id && (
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
            {error && <div className="error-message">{error}</div>}
            <div className="search-container">
              <span className="search-icon"><FaSearch /></span>
              <input
                className="search-input"
                type="text"
                placeholder="Rechercher par nom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {isLoading ? (
              <div className="loading">Chargement en cours...</div>
            ) : (
              <table className="prospects-table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Adresse</th>
                    <th>Statut</th>
                    <th>Priorité</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProspects.map((prospect) => (
                    <tr key={prospect.id}>
                      <td>{prospect.nomProspect || ''}</td>
                      <td>{prospect.email || ''}</td>
                      <td>{prospect.telephone || ''}</td>
                      <td>{prospect.adresse || ''}</td>
                      <td>
                        <span className={`status-badge status-${prospect.statut?.toLowerCase().replace(' ', '-') || 'nouveau'}`}>
                          {prospect.statut || 'Nouveau'}
                        </span>
                      </td>
                      <td>{prospect.faisabilite || ''}</td>
                      <td>
                        <button 
                          className="action-button edit-button" 
                          onClick={() => handleEdit(prospect)}
                          title="Modifier"
                        >
                          <FaEdit />
                        </button>
                        <button 
                          className="action-button delete-button" 
                          onClick={() => handleDelete(prospect.id)}
                          title="Supprimer"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
      <RobotGreeter/>
    </div>
  );
};

export default ProspectPage;