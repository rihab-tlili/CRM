import React, { useState, useEffect, useRef } from "react";
import styled, { ThemeProvider } from "styled-components";
import Sidebar from "../Sidebar/Sidebar";
import { Bar, Line, Pie } from "react-chartjs-2";
import { Chart as ChartJS, registerables } from 'chart.js';
import RobotGreeter from './RobotGreeter';
import { 
  FaBox, FaShoppingCart, FaExchangeAlt, FaMoon, 
  FaSun, FaMoneyBillWave, FaTrophy, FaUserTie, FaHistory, FaCrown,
  FaBell, FaEnvelope, FaPhone, FaCalendarAlt, FaUsers
} from 'react-icons/fa';
import { format, isToday, isBefore, subDays, isEqual } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "./Dashboard.css";
import {
  getArticles,
  getClients,
  getProspects,
  getVentes,
  getInteractions,
  deleteInteraction
} from "../../services/api";

ChartJS.register(...registerables);

const lightTheme = {
  body: '#f5f5f5',
  cardBg: 'white',
  text: '#333',
  chartBg: 'white',
  border: '#eee',
  vipColor: '#ffd700',
};

const darkTheme = {
  body: '#222',
  cardBg: '#333',
  text: '#f5f5f5',
  chartBg: '#444',
  border: '#555',
  vipColor: '#ffd700',
};

const DashboardPage = () => {
  const [theme, setTheme] = useState('light');
  const isDarkTheme = theme === 'dark';
  const [stockData, setStockData] = useState([]);
  const [ventesData, setVentesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalArticles: 0,
    totalVentes: 0,
    totalClients: 0,
    totalInteractions: 0,
    totalCA: 0,
    lastSaleDate: null,
    lastSaleAmount: 0,
    lastSaleClient: '',
    vipClientsCount: 0,
    todayInteractions: 0
  });
  const [clients, setClients] = useState([]);
  const [prospects, setProspects] = useState([]);
  const [articles, setArticles] = useState([]);
  const [topArticles, setTopArticles] = useState([]);
  const [vipClients, setVipClients] = useState([]);
  const [recentSales, setRecentSales] = useState([]);
  const [robotActive, setRobotActive] = useState(false);
  const [interactions, setInteractions] = useState([]);
  const [todayInteractions, setTodayInteractions] = useState([]);
  const audioRef = useRef(null);
  const [reminderInteractions, setReminderInteractions] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setRobotActive(true);
      if (audioRef.current) {
        audioRef.current.play().catch(e => console.log("Audio play failed:", e));
      }
      setTimeout(() => {
        setRobotActive(false);
      }, 5000);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchClients = async () => {
    try {
      const response = await getClients();
      const clientsData = response.data?.data?.clients || response.data?.clients || response.data || [];
      setClients(clientsData);
      
      const vips = clientsData.filter(client => client.is_vip);
      setVipClients(vips);
      
      setStats(prev => ({
        ...prev,
        totalClients: clientsData.length || 0,
        vipClientsCount: vips.length || 0
      }));
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchProspects = async () => {
    try {
      const response = await getProspects();
      const prospectsData = response.data?.data?.prospects || response.data?.prospects || response.data || [];
      setProspects(prospectsData);
    } catch (error) {
      console.error('Error fetching prospects:', error);
    }
  };

  const fetchArticles = async () => {
    try {
      const response = await getArticles();
      const articlesData = response.data?.data?.articles || response.data?.articles || response.data || [];
      setArticles(articlesData);
      setStockData(articlesData);
      setStats(prev => ({
        ...prev,
        totalArticles: articlesData.length || 0
      }));
    } catch (error) {
      console.error('Error fetching articles:', error);
    }
  };

  const fetchVentes = async () => {
    try {
      const response = await getVentes();
      const ventes = response.data?.data?.ventes || response.data?.ventes || response.data || [];
      setVentesData(ventes);
      
      const totalCA = ventes.reduce((sum, vente) => {
        return sum + (parseFloat(vente.prix_total) || 0);
      }, 0);
      
      let lastSale = null;
      if (ventes.length > 0) {
        const sortedVentes = [...ventes].sort((a, b) => new Date(b.date_vente) - new Date(a.date_vente));
        lastSale = sortedVentes[0];
      }

      setStats(prev => ({
        ...prev,
        totalVentes: ventes.length,
        totalCA: parseFloat(totalCA.toFixed(2)),
        lastSaleDate: lastSale ? new Date(lastSale.date_vente) : null,
        lastSaleAmount: lastSale ? parseFloat(lastSale.prix_total) : 0,
        lastSaleClient: lastSale ? getClientName(lastSale) : 'Aucune vente'
      }));
      
      const lastFiveSales = [...ventes]
        .sort((a, b) => new Date(b.date_vente) - new Date(a.date_vente))
        .slice(0, 5);
      setRecentSales(lastFiveSales);
      
      const articleSales = {};
      ventes.forEach(vente => {
        const article = articles.find(a => a.id === vente.article_id);
        if (article) {
          if (!articleSales[article.id]) {
            articleSales[article.id] = {
              designation: article.designation,
              count: 0,
              totalRevenue: 0
            };
          }
          articleSales[article.id].count += parseFloat(vente.quantite) || 1;
          articleSales[article.id].totalRevenue += parseFloat(vente.prix_total) || 0;
        }
      });
      
      const topArticles = Object.values(articleSales)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
      setTopArticles(topArticles);
    } catch (error) {
      console.error('Error fetching ventes:', error);
    }
  };

  const fetchInteractions = async () => {
    try {
      const response = await getInteractions();
      let interactionsData = response.data?.data?.interactions || response.data?.interactions || response.data || [];
      
      setInteractions(interactionsData);
      setReminderInteractions(interactionsData);
      
      const todayInt = interactionsData.filter(int => {
        const intDate = new Date(int.date_interaction);
        return isToday(intDate);
      });
      
      setTodayInteractions(todayInt);
      
      setStats(prev => ({
        ...prev,
        totalInteractions: interactionsData.length,
        todayInteractions: todayInt.length
      }));
    } catch (error) {
      console.error('Error fetching interactions:', error);
    }
  };

  const deleteInteractionFromReminder = async (interactionId) => {
    try {
      await deleteInteraction(interactionId);
      await fetchInteractions();
      toast.success('Interaction supprimée avec succès');
    } catch (error) {
      console.error('Error deleting interaction:', error);
      toast.error('Erreur lors de la suppression de l\'interaction');
    }
  };

  const getClientName = (vente) => {
    if (vente.client_id) {
      const client = clients.find(c => c.id === vente.client_id);
      return client ? client.nom : 'Client inconnu';
    } else if (vente.prospect_id) {
      const prospect = prospects.find(p => p.id === vente.prospect_id);
      return prospect ? prospect.nomProspect : 'Prospect inconnu';
    }
    return 'Client non spécifié';
  };

  const getInteractionIcon = (type) => {
    switch(type) {
      case 'email': return <FaEnvelope />;
      case 'appel': return <FaPhone />;
      case 'rendez-vous': return <FaCalendarAlt />;
      default: return <FaUsers />;
    }
  };

  const formatInteractionDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'HH:mm');
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchArticles();
      await fetchClients();
      await fetchProspects();
      await fetchVentes();
      await fetchInteractions();
      setLoading(false);
    };
    
    loadData();
  }, []);

  const stockLevelsData = {
    labels: stockData.slice(0, 5).map(item => item.designation),
    datasets: [
      {
        label: 'Stock Actuel',
        data: stockData.slice(0, 5).map(item => item.quantiteStock),
        backgroundColor: 'rgba(16, 156, 232, 0.5)',
        borderColor: 'rgb(13, 120, 155)',
        borderWidth: 1,
      },
      {
        label: 'Seuil Minimum',
        data: stockData.slice(0, 5).map(item => item.seuilMinimum),
        backgroundColor: 'rgba(198, 246, 4, 0.5)',
        borderColor: 'rgb(168, 203, 53)',
        borderWidth: 1,
      },
      {
        label: 'Stock Alerte',
        data: stockData.slice(0, 5).map(item => item.stockAlerte),
        backgroundColor: 'rgba(218, 36, 8, 0.5)',
        borderColor: 'rgb(239, 56, 6)',
        borderWidth: 1,
      },
    ],
  };

  const monthlySalesData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Ventes Mensuelles (DH)',
        data: [65, 59, 80, 81, 56, 55],
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
        tension: 0.1
      },
    ],
  };

  const paymentMethodsData = {
    labels: ['Espèce', 'Carte Bancaire', 'Chèque', 'Virement'],
    datasets: [
      {
        data: [3000, 1500, 500, 1000],
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const toggleTheme = () => {
    setTheme(isDarkTheme ? 'light' : 'dark');
  };

  const removeFromReminders = (interactionId) => {
    setReminderInteractions(prev => 
      prev.filter(interaction => interaction.id !== interactionId)
    );
    toast.success('Interaction retirée des rappels');
  };

  return (
    <div className={`page-container theme-${theme}`}>
      <audio ref={audioRef} src="https://www.soundjay.com/robot/sounds/robot-blip-01.mp3" />
      <Sidebar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Tableau de Bord</h1>
          <button className="theme-toggle" onClick={toggleTheme}>
            {isDarkTheme ? <FaSun /> : <FaMoon />}
          </button>
        </div>
        
        <div className="dashboard-grid">
          <div className="cards-row">
            <div className="stats-card">
              <div className="card-icon"><FaBox /></div>
              <div className="card-title">Articles Totaux</div>
              <div className="card-value">{loading ? '...' : stats.totalArticles}</div>
            </div>
            <div className="stats-card">
              <div className="card-icon"><FaShoppingCart /></div>
              <div className="card-title">Ventes Totales</div>
              <div className="card-value">{stats.totalVentes}</div>
              <div className="card-sub-value">
                Dernière vente: {stats.lastSaleDate ? format(stats.lastSaleDate, 'dd/MM/yyyy') : 'Aucune'}
              </div>
            </div>
            <div className="stats-card">
              <div className="card-icon"><FaMoneyBillWave /></div>
              <div className="card-title">Chiffre d'Affaires</div>
              <div className="card-value">{stats.totalCA.toLocaleString()} DH</div>
              <div className="card-sub-value">
                Dernier client: {stats.lastSaleClient}
              </div>
            </div>
            <div className="stats-card">
              <div className="card-icon"><FaExchangeAlt /></div>
              <div className="card-title">Interactions</div>
              <div className="card-value">
                {stats.totalInteractions}
                <div className="today-interactions">
                  (Aujourd'hui: {stats.todayInteractions})
                </div>
              </div>
            </div>
          </div>

          <div className="interaction-reminder-card">
            <h3 className="card-title">
              <FaBell className="card-icon-inline" />
              Rappel des Interactions
            </h3>
            
            {reminderInteractions.filter(int => 
              int.statut === 'En cours' || int.statut === 'Planifié'
            ).length > 0 ? (
              <div className="reminders-list">
                {reminderInteractions
                  .filter(int => int.statut === 'En cours' || int.statut === 'Planifié')
                  .map((interaction, index) => {
                    const client = clients.find(c => c.id === interaction.client_id);
                    const prospect = prospects.find(p => p.id === interaction.prospect_id);
                    const name = client?.nom || prospect?.nomProspect || 'N/A';
                    
                    return (
                      <div className="reminder-item" key={`int-${index}`}>
                        <div className="reminder-header">
                          <div className="reminder-title">
                            {getInteractionIcon(interaction.type)}
                            {interaction.type === 'appel' ? ' Appel' : 
                             interaction.type === 'email' ? ' Email' : 
                             interaction.type === 'rendez-vous' ? ' Rendez-vous' : ' Interaction'}
                          </div>
                          <div className="reminder-actions">
                            <div className="reminder-date">
                              {format(new Date(interaction.date_interaction), 'dd/MM/yyyy HH:mm')}
                            </div>
                            <button 
                              onClick={() => removeFromReminders(interaction.id)}
                              className="remove-reminder-button"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                        
                        <div className="reminder-client">
                          {name}
                          <span className={`status-badge status-${interaction.statut?.toLowerCase().replace(' ', '-')}`}>
                            {interaction.statut}
                          </span>
                        </div>
                        
                        {interaction.notes && (
                          <div className="reminder-notes">
                            {interaction.notes.length > 50 
                              ? `${interaction.notes.substring(0, 50)}...` 
                              : interaction.notes}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="no-reminders">
                Aucune interaction en cours ou planifiée
              </div>
            )}
          </div>

          <div className="cards-row">
            <div className="chart-card">
              <h3 className="card-title">Niveaux de Stock</h3>
              <div className="chart-container">
                {loading ? (
                  <div className="chart-loading">
                    Chargement des données...
                  </div>
                ) : (
                  <Bar 
                    data={stockLevelsData} 
                    options={{ 
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        y: {
                          beginAtZero: true,
                          title: {
                            display: true,
                            text: 'Quantité'
                          }
                        }
                      }
                    }} 
                  />
                )}
              </div>
            </div>
            
            <div className="chart-card">
              <h3 className="card-title">Ventes Mensuelles</h3>
              <div className="chart-container">
                <Line 
                  data={monthlySalesData} 
                  options={{ 
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      y: {
                        beginAtZero: true,
                        title: {
                          display: true,
                          text: 'Montant (DH)'
                        }
                      }
                    }
                  }} 
                />
              </div>
            </div>
            
            <div className="chart-card">
              <h3 className="card-title">Modes de Paiement</h3>
              <div className="chart-container">
                <Pie 
                  data={paymentMethodsData} 
                  options={{ 
                    responsive: true,
                    maintainAspectRatio: false,
                  }} 
                />
              </div>
            </div>
          </div>

          <div className="top-items-card">
            <h3 className="card-title">
              <FaUserTie className="card-icon-inline" />
              Clients VIP ({stats.vipClientsCount})
            </h3>
            {vipClients.length > 0 ? (
              vipClients.slice(0, 5).map((client, index) => (
                <div className="top-item" key={`vip-${index}`}>
                  <div className="top-item-name">
                    {client.nom}
                    <span className="vip-badge">
                      <FaCrown /> VIP
                    </span>
                  </div>
                  <div className="top-item-value">{client.statut}</div>
                </div>
              ))
            ) : (
              <div className="no-data">
                Aucun client VIP trouvé
              </div>
            )}
          </div>

          <div className="recent-sales-card">
            <h3 className="card-title">
              <FaHistory className="card-icon-inline" />
              Dernières Ventes
            </h3>
            {recentSales.length > 0 ? (
              recentSales.map((sale, index) => {
                let clientName = 'Client inconnu';
                if (sale.client_id) {
                  const client = clients.find(c => c.id === sale.client_id);
                  if (client) clientName = client.nom;
                } else if (sale.prospect_id) {
                  const prospect = prospects.find(p => p.id === sale.prospect_id);
                  if (prospect) clientName = prospect.nomProspect;
                }
                
                const article = articles.find(a => a.id === sale.article_id);
                const articleName = article ? article.designation : 'Article inconnu';
                
                return (
                  <div className="sale-item" key={`sale-${index}`}>
                    <div>
                      <div className="sale-client">{clientName}</div>
                      <div className="sale-details">
                        {articleName} - {format(new Date(sale.date_vente), 'dd/MM/yyyy')}
                      </div>
                    </div>
                    <div className="sale-amount">
                      {parseFloat(sale.prix_total).toFixed(2)} DH
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-data">
                Aucune vente récente
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;