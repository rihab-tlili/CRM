import React, { useState, useEffect } from "react";
import Sidebar from "../Sidebar/Sidebar";
import RobotGreeter from './RobotGreeter';
import { FaEdit, FaTrash, FaSearch, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import "./Taches.css";
import {
  getTaches,
  createTache,
  updateTache,
  deleteTache
} from "../../services/api";

const TachesPage = () => {
  const [taches, setTaches] = useState([]);
  const [form, setForm] = useState({
    titre: "",
    description: "",
    dateEcheance: "",
    priorite: "",
    statut: "",
    responsable: "",
    projet: "",
    tempsEstime: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatut, setSelectedStatut] = useState("Tous");
  const [selectedProjet, setSelectedProjet] = useState("Tous");
  const [selectedResponsable, setSelectedResponsable] = useState("Tous");
  const rowsPerPage = 6;

  useEffect(() => {
    fetchTaches();
  }, []);

  const fetchTaches = async () => {
    try {
      const response = await getTaches();
      setTaches(response.data || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const statuts = ["Tous", ...new Set(taches.map(tache => tache.statut))];
  const projets = ["Tous", ...new Set(taches.map(tache => tache.projet))];
  const responsables = ["Tous", ...new Set(taches.map(tache => tache.responsable))];

  const filteredTaches = taches.filter(tache => {
    const matchesSearch = tache.titre.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         tache.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatut = selectedStatut === "Tous" || tache.statut === selectedStatut;
    const matchesProjet = selectedProjet === "Tous" || tache.projet === selectedProjet;
    const matchesResponsable = selectedResponsable === "Tous" || tache.responsable === selectedResponsable;
    return matchesSearch && matchesStatut && matchesProjet && matchesResponsable;
  });

  const totalPages = Math.ceil(filteredTaches.length / rowsPerPage);
  const paginatedTaches = filteredTaches.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateTache(editingId, {
          titre: form.titre,
          description: form.description,
          dateEcheance: form.dateEcheance,
          priorite: form.priorite,
          statut: form.statut,
          responsable: form.responsable,
          projet: form.projet,
          tempsEstime: form.tempsEstime
        });
      } else {
        await createTache({
          titre: form.titre,
          description: form.description,
          dateEcheance: form.dateEcheance,
          priorite: form.priorite,
          statut: form.statut,
          responsable: form.responsable,
          projet: form.projet,
          tempsEstime: form.tempsEstime
        });
      }
      fetchTaches();
      resetForm();
    } catch (error) {
      console.error("Error saving task:", error);
    }
  };

  const handleEdit = (tache) => {
    setForm({
      titre: tache.titre,
      description: tache.description,
      dateEcheance: tache.date_echeance,
      priorite: tache.priorite,
      statut: tache.statut,
      responsable: tache.responsable,
      projet: tache.projet,
      tempsEstime: tache.temps_estime
    });
    setEditingId(tache.id);
  };

  const handleDelete = async (id) => {
    try {
      await deleteTache(id);
      fetchTaches();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const resetForm = () => {
    setForm({
      titre: "",
      description: "",
      dateEcheance: "",
      priorite: "",
      statut: "",
      responsable: "",
      projet: "",
      tempsEstime: ""
    });
    setEditingId(null);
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
            <h2>{editingId ? 'Modifier une Tâche' : 'Ajouter une Tâche'}</h2>
            
            <div className="input-group">
              <label>Titre*</label>
              <input 
                className="form-input"
                name="titre" 
                value={form.titre} 
                onChange={handleChange} 
                required 
              />
            </div>
            
            <div className="input-group">
              <label>Description</label>
              <input 
                className="form-input"
                name="description" 
                value={form.description} 
                onChange={handleChange} 
              />
            </div>
            
            <div className="two-column-group">
              <div className="input-group">
                <label>Date Échéance*</label>
                <input 
                  className="form-input"
                  type="date" 
                  name="dateEcheance" 
                  value={form.dateEcheance} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              
              <div className="input-group">
                <label>Temps Estimé</label>
                <input 
                  className="form-input"
                  name="tempsEstime" 
                  value={form.tempsEstime} 
                  onChange={handleChange} 
                  placeholder="Ex: 2 heures"
                />
              </div>
            </div>
            
            <div className="two-column-group">
              <div className="input-group">
                <label>Priorité*</label>
                <select 
                  className="form-select"
                  name="priorite" 
                  value={form.priorite} 
                  onChange={handleChange} 
                  required
                >
                  <option value="">Sélectionner</option>
                  <option value="basse">Basse</option>
                  <option value="moyenne">Moyenne</option>
                  <option value="élevée">Élevée</option>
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
                  <option value="">Sélectionner</option>
                  <option value="à faire">À faire</option>
                  <option value="en cours">En cours</option>
                  <option value="terminée">Terminée</option>
                </select>
              </div>
            </div>
            
            <button className="submit-button" type="submit">
              {editingId ? 'Mettre à jour' : 'Ajouter'}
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

          <div className="table-wrapper">
            <div className="search-and-filter-container">
              <div className="search-container">
                <FaSearch />
                <input 
                  className="search-input"
                  type="text" 
                  placeholder="Rechercher par titre ou description..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              
              <div className="filter-group">
                <div className="category-filter">
                  <label>Statut:</label>
                  <select 
                    className="form-select"
                    value={selectedStatut}
                    onChange={(e) => {
                      setSelectedStatut(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {statuts.map(statut => (
                      <option key={statut} value={statut}>{statut}</option>
                    ))}
                  </select>
                </div>
                
                <div className="category-filter">
                  <label>Article demandé</label>
                  <select 
                    className="form-select"
                    value={selectedProjet}
                    onChange={(e) => {
                      setSelectedProjet(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {projets.map(projet => (
                      <option key={projet} value={projet}>{projet}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="table-scroll-container">
              <table className="taches-table">
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Description</th>
                    <th>Date Échéance</th>
                    <th>Priorité</th>
                    <th>Statut</th>
                    <th>Temps Estimé</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTaches.length > 0 ? (
                    paginatedTaches.map(tache => (
                      <tr key={tache.id}>
                        <td>{tache.titre}</td>
                        <td>{tache.description}</td>
                        <td>{tache.date_echeance}</td>
                        <td>
                          <span className={`priority-indicator priority-${tache.priorite}`}>
                            {tache.priorite}
                          </span>
                        </td>
                        <td>
                          <span className={`status-indicator status-${tache.statut}`}>
                            {tache.statut}
                          </span>
                        </td>
                        <td>{tache.temps_estime}</td>
                        <td>
                          <button 
                            className="action-button edit-button" 
                            onClick={() => handleEdit(tache)}
                          >
                            <FaEdit />
                          </button>
                          <button 
                            className="action-button delete-button" 
                            onClick={() => handleDelete(tache.id)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="no-data">
                        Aucune tâche trouvée
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            {filteredTaches.length > rowsPerPage && (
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
      <RobotGreeter />
    </div>
  );
};

export default TachesPage;