import React, { useState, useEffect } from "react";
import Sidebar from "../Sidebar/Sidebar";
import RobotGreeter from './RobotGreeter';
import { FaEdit, FaTrash, FaSearch, FaArrowLeft, FaArrowRight, FaEnvelope } from 'react-icons/fa';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./Interactions.css";
import {
  getInteractions,
  getClients,
  getProspects,
  createInteraction,
  updateInteraction,
  deleteInteraction
} from "../../services/api";

const InteractionsPage = () => {
  const [interactions, setInteractions] = useState([]);
  const [clients, setClients] = useState([]);
  const [prospects, setProspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    client_id: "",
    prospect_id: "",
    type: "appel",
    date_interaction: new Date().toISOString().slice(0, 16),
    duree: "",
    notes: "",
    statut: "Planifié",
    priorite: "Moyenne",
    responsable: "",
    resultat: "",
    prochaine_action: "",
    date_prochaine_action: ""
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("Tous");
  const [selectedStatus, setSelectedStatus] = useState("Tous");
  const rowsPerPage = 6;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [interactionsRes, clientsRes, prospectsRes] = await Promise.all([
          getInteractions(),
          getClients(),
          getProspects()
        ]);
        
        if (interactionsRes.data && interactionsRes.data.data && interactionsRes.data.data.interactions) {
          setInteractions(interactionsRes.data.data.interactions);
        } else {
          console.error("Interactions data structure not as expected:", interactionsRes.data);
        }
        
        if (clientsRes.data) {
          const clientsData = clientsRes.data.data?.clients || 
                             clientsRes.data.clients || 
                             clientsRes.data;
          if (clientsData && Array.isArray(clientsData)) {
            setClients(clientsData);
          } else {
            console.error("Clients data is not an array:", clientsData);
          }
        } else {
          console.error("No data in clients response:", clientsRes);
        }
        
        if (prospectsRes.data && prospectsRes.data.data && prospectsRes.data.data.prospects) {
          setProspects(prospectsRes.data.data.prospects);
        } else if (prospectsRes.data && Array.isArray(prospectsRes.data)) {
          setProspects(prospectsRes.data);
        } else {
          console.error("Prospects data structure not as expected:", prospectsRes.data);
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError(err.response?.data?.message || err.message || "Failed to load data");
        toast.error(err.response?.data?.message || err.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      if ((!form.client_id && !form.prospect_id) || !form.type || !form.date_interaction) {
        throw new Error("Veuillez sélectionner un client ou un prospect et remplir tous les champs obligatoires");
      }

      const interactionData = {
        client_id: form.client_id || null,
        prospect_id: form.prospect_id || null,
        type: form.type,
        date_interaction: form.date_interaction,
        duree: form.duree || null,
        notes: form.notes || null,
        statut: form.statut,
        priorite: form.priorite,
        responsable: form.responsable || null,
        resultat: form.resultat || null,
        prochaine_action: form.prochaine_action || null,
        date_prochaine_action: form.date_prochaine_action || null
      };

      let response;
      if (editingId) {
        response = await updateInteraction(editingId, interactionData);
        const updatedInteraction = response.data?.data?.interaction || response.data;
        if (!updatedInteraction) {
          throw new Error("La réponse du serveur ne contient pas les données mises à jour");
        }

        setInteractions(prev => prev.map(i => 
          i.id === editingId ? updatedInteraction : i
        ));
        toast.success("Interaction mise à jour avec succès !");
      } else {
        response = await createInteraction(interactionData);
        const newInteraction = response.data?.data?.interaction || response.data;
        
        if (!newInteraction) {
          throw new Error("La réponse du serveur ne contient pas la nouvelle interaction");
        }

        setInteractions(prev => [newInteraction, ...prev]);
        toast.success("Interaction créée avec succès !");
      }
      
      setForm({
        client_id: "",
        prospect_id: "",
        type: "appel",
        date_interaction: new Date().toISOString().slice(0, 16),
        duree: "",
        notes: "",
        statut: "Planifié",
        priorite: "Moyenne",
        responsable: "",
        resultat: "",
        prochaine_action: "",
        date_prochaine_action: ""
      });
      setEditingId(null);
    } catch (err) {
      console.error('Submission error:', err);
      toast.error(err.response?.data?.message || err.message || "Échec de l'opération");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (interaction) => {
    setEditingId(interaction.id);
    setForm({
      client_id: interaction.client_id || "",
      prospect_id: interaction.prospect_id || "",
      type: interaction.type || "appel",
      date_interaction: interaction.date_interaction ? 
        new Date(interaction.date_interaction).toISOString().slice(0, 16) : 
        new Date().toISOString().slice(0, 16),
      duree: interaction.duree || "",
      notes: interaction.notes || "",
      statut: interaction.statut || "Planifié",
      priorite: interaction.priorite || "Moyenne",
      responsable: interaction.responsable || "",
      resultat: interaction.resultat || "",
      prochaine_action: interaction.prochaine_action || "",
      date_prochaine_action: interaction.date_prochaine_action ? 
        new Date(interaction.date_prochaine_action).toISOString().slice(0, 16) : ""
    });
    
    document.querySelector('.add-interaction-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette interaction ?")) return;
    
    try {
      setLoading(true);
      await deleteInteraction(id);
      setInteractions(prev => prev.filter(i => i.id !== id));
      toast.success("Interaction supprimée avec succès !");
    } catch (err) {
      console.error('Deletion error:', err);
      toast.error(err.response?.data?.message || err.message || "Échec de la suppression de l'interaction");
    } finally {
      setLoading(false);
    }
  };

  const filteredInteractions = interactions.filter(interaction => {
    const client = clients.find(c => c.id === interaction.client_id);
    const prospect = prospects.find(p => p.id === interaction.prospect_id);
    const name = client?.nom || prospect?.nomProspect || '';
    
    const matchesSearch = searchTerm === '' || 
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      interaction.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedType === "Tous" || interaction.type === selectedType;
    const matchesStatus = selectedStatus === "Tous" || interaction.statut === selectedStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalPages = Math.ceil(filteredInteractions.length / rowsPerPage);
  const paginatedInteractions = filteredInteractions.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const interactionTypes = ["Tous", ...new Set(interactions.map(i => i.type))];
  const interactionStatuses = ["Tous", ...new Set(interactions.map(i => i.statut))];

  const getStatusColor = (status) => {
    switch(status) {
      case "Planifié": return "#2196F3";
      case "En cours": return "#FFC107";
      case "Complété": return "#4CAF50";
      case "Annulé": return "#F44336";
      default: return "#9E9E9E";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="page-container">
      <Sidebar />
      <div className="content">
        <div className="form-and-table-container">
          <form className="add-interaction-form" onSubmit={handleSubmit}>
            <h2 className="form-title">
              {editingId ? "Modifier l'interaction" : "Ajouter une nouvelle interaction"}
            </h2>
            
            <div className="two-column-group">
              <div className="input-group">
                <label>Client</label>
                <select 
                  className="form-select"
                  name="client_id" 
                  value={form.client_id} 
                  onChange={handleChange}
                >
                  <option value="">Sélectionner un client</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>
                      {client.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Prospect</label>
                <select 
                  className="form-select"
                  name="prospect_id" 
                  value={form.prospect_id} 
                  onChange={handleChange}
                >
                  <option value="">Sélectionner un prospect</option>
                  {prospects.map(prospect => (
                    <option key={prospect.id} value={prospect.id}>
                      {prospect.nomProspect}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="two-column-group">
              <div className="input-group">
                <label>Type*</label>
                <select 
                  className="form-select"
                  name="type" 
                  value={form.type} 
                  onChange={handleChange} 
                  required
                >
                  <option value="appel">Appel téléphonique</option>
                  <option value="email">Email</option>
                  <option value="rendez-vous">Réunion</option>
                  <option value="visioconférence">Visioconférence</option>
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
                  <option value="Planifié">Planifié</option>
                  <option value="En cours">En cours</option>
                  <option value="Complété">Terminé</option>
                  <option value="Annulé">Annulé</option>
                </select>
              </div>
            </div>

            <div className="input-group">
              <label>Date & Heure*</label>
              <input 
                className="form-input"
                type="datetime-local" 
                name="date_interaction" 
                value={form.date_interaction} 
                onChange={handleChange} 
                required
              />
            </div>

            <div className="two-column-group">
              <div className="input-group">
                <label>Priorité</label>
                <select 
                  className="form-select"
                  name="priorite" 
                  value={form.priorite} 
                  onChange={handleChange}
                >
                  <option value="Haute">Haute</option>
                  <option value="Moyenne">Moyenne</option>
                  <option value="Basse">Basse</option>
                </select>
              </div>

              <div className="input-group">
                <label>Durée (minutes)</label>
                <input 
                  className="form-input"
                  type="number" 
                  name="duree" 
                  value={form.duree} 
                  onChange={handleChange}
                  min="1"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Notes</label>
              <textarea 
                className="form-textarea"
                name="notes" 
                value={form.notes} 
                onChange={handleChange}
                rows="3"
              />
            </div>

            <button className="submit-button" type="submit" disabled={loading}>
              {loading ? "Enregistrement..." : editingId ? "Mettre à jour" : "Ajouter"}
            </button>
            {editingId && (
              <button 
                className="cancel-button"
                type="button" 
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    client_id: "",
                    prospect_id: "",
                    type: "appel",
                    date_interaction: new Date().toISOString().slice(0, 16),
                    duree: "",
                    notes: "",
                    statut: "Planifié",
                    priorite: "Moyenne",
                    responsable: "",
                    resultat: "",
                    prochaine_action: "",
                    date_prochaine_action: ""
                  });
                }}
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
                  placeholder="Rechercher par client/prospect ou notes..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              
              <div className="filter-group">
                <div className="category-filter">
                  <label>Type:</label>
                  <select 
                    className="form-select"
                    value={selectedType}
                    onChange={(e) => {
                      setSelectedType(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {interactionTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="category-filter">
                  <label>Statut:</label>
                  <select 
                    className="form-select"
                    value={selectedStatus}
                    onChange={(e) => {
                      setSelectedStatus(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {interactionStatuses.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <table className="interactions-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Type</th>
                  <th>Date/Heure</th>
                  <th>Durée</th>
                  <th>Priorité</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedInteractions.length > 0 ? (
                  paginatedInteractions.map(interaction => {
                    const client = clients.find(c => c.id === interaction.client_id);
                    const prospect = prospects.find(p => p.id === interaction.prospect_id);
                    const name = client?.nom || prospect?.nomProspect || 'N/A';
                    const type = client ? 'Client' : 'Prospect';
                    
                    return (
                      <tr key={interaction.id}>
                        <td>
                          <div>{name}</div>
                          <div className="entity-type">({type})</div>
                        </td>
                        <td>{interaction.type}</td>
                        <td>{formatDate(interaction.date_interaction)}</td>
                        <td>{interaction.duree || 'N/A'}</td>
                        <td>{interaction.priorite}</td>
                        <td>
                          <span className={`status-badge status-${interaction.statut?.toLowerCase().replace(' ', '-')}`}>
                            {interaction.statut}
                          </span>
                        </td>
                        <td>
                          <div className="action-icons">
                            <button 
                              className="action-button edit-button" 
                              onClick={() => handleEdit(interaction)}
                            >
                              <FaEdit />
                            </button>
                            
                            <button 
                              className="action-button delete-button" 
                              onClick={() => handleDelete(interaction.id)}
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="no-data">
                      Aucune interaction trouvée
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            
            {filteredInteractions.length > rowsPerPage && (
              <div className="pagination-container">
                <button 
                  className="pagination-button"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <FaArrowLeft />
                </button>
                
                <span className="page-info">
                  Page {currentPage} sur {totalPages}
                </span>
                
                <button 
                  className="pagination-button"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <FaArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <RobotGreeter />
    </div>
  );
};

export default InteractionsPage;