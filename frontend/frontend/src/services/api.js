import axios from 'axios';
import { API_URL } from './config';

// Auth API
export const loginUser = async (email, password) => {
  return axios.post(`${API_URL}/auth/login`, {
    email,
    password
  });
};

export const signupUser = async (formData) => {
  return axios.post(`${API_URL}/auth/register`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

// Clients API
export const getClients = async () => {
  return axios.get(`${API_URL}/clients`);
};

export const createClient = async (clientData) => {
  return axios.post(`${API_URL}/clients`, clientData);
};

export const updateClient = async (id, clientData) => {
  return axios.put(`${API_URL}/clients/${id}`, clientData);
};

export const deleteClient = async (id) => {
  return axios.delete(`${API_URL}/clients/${id}`);
};

export const toggleVipStatus = async (id, isVip) => {
  return axios.patch(`${API_URL}/clients/${id}/vip`, {
    is_vip: isVip
  });
};

export const searchClients = async (searchTerm) => {
  return axios.get(`${API_URL}/clients/search?name=${searchTerm}`);
};
// Prospects API
export const getProspects = async () => {
  return axios.get(`${API_URL}/prospects`);
};

export const createProspect = async (prospectData) => {
  return axios.post(`${API_URL}/prospects`, prospectData);
};

export const updateProspect = async (id, prospectData) => {
  return axios.patch(`${API_URL}/prospects/${id}`, prospectData);
};

export const deleteProspect = async (id) => {
  return axios.delete(`${API_URL}/prospects/${id}`);
};
// Articles API
export const getArticles = async (search = '', category = 'Tous', page = 1) => {
  return axios.get(`${API_URL}/articles`, {
    params: { search, category, page }
  });
};

export const getArticleCategories = async () => {
  return axios.get(`${API_URL}/articles/categories`);
};

export const createArticle = async (articleData) => {
  return axios.post(`${API_URL}/articles`, articleData);
};

export const updateArticle = async (id, articleData) => {
  return axios.patch(`${API_URL}/articles/${id}`, articleData);
};

export const deleteArticle = async (id) => {
  return axios.delete(`${API_URL}/articles/${id}`);
};
// Vente API
export const getVentes = async () => {
  return axios.get(`${API_URL}/ventes`);
};

export const createVente = async (venteData) => {
  return axios.post(`${API_URL}/ventes`, venteData);
};

export const updateVente = async (id, venteData) => {
  return axios.put(`${API_URL}/ventes/${id}`, venteData);
};

export const deleteVente = async (id) => {
  return axios.delete(`${API_URL}/ventes/${id}`);
};
// Devis API
export const getAllDevis = async () => {
  return axios.get(`${API_URL}/devis`);
};

export const getDevisById = async (id) => {
  return axios.get(`${API_URL}/devis/${id}`);
};

export const createDevis = async (devisData) => {
  return axios.post(`${API_URL}/devis`, devisData);
};

export const updateDevis = async (id, devisData) => {
  return axios.patch(`${API_URL}/devis/${id}`, devisData);
};

export const deleteDevis = async (id) => {
  return axios.delete(`${API_URL}/devis/${id}`);
};

export const transferToVente = async (id) => {
  return axios.get(`${API_URL}/devis/${id}/for-vente`);
};
// Interactions API
export const getInteractions = async () => {
  return axios.get(`${API_URL}/interactions`);
};

export const createInteraction = async (interactionData) => {
  return axios.post(`${API_URL}/interactions`, interactionData);
};

export const updateInteraction = async (id, interactionData) => {
  return axios.put(`${API_URL}/interactions/${id}`, interactionData);
};

export const deleteInteraction = async (id) => {
  return axios.delete(`${API_URL}/interactions/${id}`);
};
// User Profile API
export const getUserProfile = async () => {
  const token = localStorage.getItem('token');
  return axios.get(`${API_URL}/users/profile`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const updateUserProfile = async (formData) => {
  const token = localStorage.getItem('token');
  return axios.put(`${API_URL}/users/profile`, formData, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'multipart/form-data'
    }
  });
};

export const getAllUsers = async () => {
  const token = localStorage.getItem('token');
  return axios.get(`${API_URL}/users`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const deleteUser = async (userId) => {
  const token = localStorage.getItem('token');
  return axios.delete(`${API_URL}/users/${userId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};
// Tâches API
export const getTaches = async () => {
  return axios.get(`${API_URL}/taches`);
};

export const createTache = async (tacheData) => {
  return axios.post(`${API_URL}/taches`, tacheData);
};

export const updateTache = async (id, tacheData) => {
  return axios.put(`${API_URL}/taches/${id}`, tacheData);
};

export const deleteTache = async (id) => {
  return axios.delete(`${API_URL}/taches/${id}`);
};