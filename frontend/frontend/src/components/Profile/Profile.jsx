import React, { useState, useEffect, useRef } from 'react';
import { FaUser, FaSave, FaCamera, FaUserShield, FaUserCheck, FaLock, FaEye, FaEyeSlash, FaEdit, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import RobotGreeter from '../RobotGreeter/RobotGreeter';
import "./Profile.css";
import {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  deleteUser
} from "../../services/api";

const ProfilePage = ({ onLogout }) => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    role: 'user',
    photo: null,
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [apiSuccess, setApiSuccess] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await getUserProfile();
        const userData = response.data;
        setUser(userData);
        setFormData({
          firstName: userData.first_name || '',
          lastName: userData.last_name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          bio: userData.bio || '',
          role: userData.role || 'user',
          photo: null,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });

        if (userData.photo_path) {
          setPhotoPreview(`http://localhost:5000/${userData.photo_path}`);
        }

        if (userData.role === 'admin') {
          fetchAllUsers(token);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération du profil:', error);
        if (error.response?.status === 401) {
          handleLogout();
        } else {
          setApiError('Échec du chargement des données du profil. Veuillez réessayer.');
        }
      }
    };

    const fetchAllUsers = async (token) => {
      try {
        setLoadingUsers(true);
        const response = await getAllUsers();
        setAllUsers(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs:', error);
        setApiError('Échec du chargement de la liste des utilisateurs. Veuillez réessayer.');
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUserProfile();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData(prev => ({
        ...prev,
        photo: file
      }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    setApiError('');
    setApiSuccess('');

    try {
      const formDataToSend = new FormData();
      
      formDataToSend.append('is_active', 'true');
      formDataToSend.append('firstName', formData.firstName);
      formDataToSend.append('lastName', formData.lastName);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('bio', formData.bio);
      formDataToSend.append('role', formData.role);
      
      if (formData.photo) {
        formDataToSend.append('photo', formData.photo);
      }

      if (formData.currentPassword && formData.newPassword) {
        if (formData.newPassword !== formData.confirmPassword) {
          throw new Error("Les nouveaux mots de passe ne correspondent pas");
        }
        formDataToSend.append('currentPassword', formData.currentPassword);
        formDataToSend.append('newPassword', formData.newPassword);
      }

      const response = await updateUserProfile(formDataToSend);
      const updatedUser = response.data.user;
      setUser(updatedUser);
      setApiSuccess('Profil mis à jour avec succès !');
      setTimeout(() => setApiSuccess(''), 3000);
      
      if (updatedUser.photo_path) {
        setPhotoPreview(`http://localhost:5000/${updatedUser.photo_path}`);
      }

      setFormData(prev => ({
        ...prev,
        firstName: updatedUser.first_name || prev.firstName,
        lastName: updatedUser.last_name || prev.lastName,
        email: updatedUser.email || prev.email,
        phone: updatedUser.phone || prev.phone,
        bio: updatedUser.bio || prev.bio,
        role: updatedUser.role || prev.role,
        photo: null,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));

      setShowPasswordFields(false);

    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error);
      const errorMessage = error.response?.data?.message || 
                         error.message || 
                         'Échec de la mise à jour du profil. Veuillez réessayer.';
      setApiError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return;
    
    try {
      await deleteUser(userId);
      setAllUsers(allUsers.filter(user => user.id !== userId));
      setApiSuccess('Utilisateur supprimé avec succès !');
      setTimeout(() => setApiSuccess(''), 3000);
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', error);
      setApiError('Échec de la suppression de l\'utilisateur. Veuillez réessayer.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (onLogout) onLogout();
    navigate('/LoginPage');
  };

  const getRoleIcon = () => {
    if (!user) return <FaUser />;
    switch(user.role) {
      case 'admin': return <FaUserShield />;
      case 'manager': return <FaUserCheck />;
      default: return <FaUser />;
    }
  };

  if (!user) {
    return (
      <div className="page-container">
        <div className="content">
          <div className="loading-container">
            Chargement du profil...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Sidebar />
      <div className="content">
        {apiError && (
          <div className="error-message">
            {apiError}
          </div>
        )}

        {apiSuccess && (
          <div className="success-message">
            {apiSuccess}
          </div>
        )}

        <div className="profile-grid">
          <div className="profile-card">
            <div className="profile-image" onClick={() => fileInputRef.current.click()}>
              {photoPreview ? (
                <img src={photoPreview} alt="Profil" />
              ) : (
                getRoleIcon()
              )}
            </div>
            
            <h2 className="profile-name">
              {`${user.first_name} ${user.last_name}`}
              <span className="status-badge active">Actif</span>
            </h2>
            
            <div className="profile-info">
              <div className="info-item">
                <span className="info-label">Rôle</span>
                <span className={`role-badge role-${user.role}`}>
                  {user.role === 'admin' ? 'Administrateur' : 
                   user.role === 'manager' ? 'Gestionnaire' : 'Utilisateur'}
                </span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Email</span>
                <span>{user.email}</span>
              </div>
              
              {user.phone && (
                <div className="info-item">
                  <span className="info-label">Téléphone</span>
                  <span>{user.phone}</span>
                </div>
              )}

              {user.bio && (
                <div className="info-item">
                  <span className="info-label">Bio</span>
                  <div className="bio-text">{user.bio}</div>
                </div>
              )}
            </div>
            
            <button 
              onClick={handleLogout}
              className="logout-button"
            >
              Déconnexion
            </button>
          </div>

          <div className="profile-form">
            <h2 className="form-title">
              Modifier le profil
            </h2>
            
            <input
              type="file"
              className="photo-input"
              ref={fileInputRef}
              onChange={handlePhotoChange}
              accept="image/*"
            />
            
            <div className="form-row">
              <div className="form-group">
                <label>Prénom</label>
                <input
                  type="text"
                  className="form-input"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Nom</label>
                <input
                  type="text"
                  className="form-input"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  className="form-input"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="tel"
                  className="form-input"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+1234567890"
                />
              </div>
            </FormRow>

            <div className="form-row">
              <div className="form-group">
                <label>Rôle</label>
                <select
                  className="form-select"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                >
                  <option value="user">Utilisateur</option>
                  <option value="manager">Gestionnaire</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label>Bio</label>
              <textarea
                className="form-textarea"
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                placeholder="Parlez-nous de vous..."
              />
            </div>
            
            <div className="form-group">
              <label>Photo de profil</label>
              <button
                className="photo-upload-button"
                onClick={() => fileInputRef.current.click()}
              >
                <FaCamera /> {formData.photo ? 'Changer la photo' : 'Télécharger une photo'}
              </button>
              {formData.photo && (
                <span className="photo-name">
                  {formData.photo.name}
                </span>
              )}
            </div>

            <div className="button-group">
              <button 
                className="primary-button"
                onClick={handleSave} 
                disabled={isSubmitting}
              >
                <FaSave /> {isSubmitting ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </div>

          <div className="password-card">
            <h3 className="password-title" onClick={() => setShowPasswordFields(!showPasswordFields)}>
              <FaLock /> Changer le mot de passe {showPasswordFields ? '▲' : '▼'}
            </h3>
            
            {showPasswordFields && (
              <>
                <div className="form-group">
                  <label>Mot de passe actuel</label>
                  <div className="password-input-container">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      className="form-input"
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleInputChange}
                      placeholder="Entrez le mot de passe actuel"
                    />
                    <span className="password-toggle" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>
                      {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                    </span>
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Nouveau mot de passe</label>
                    <div className="password-input-container">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        className="form-input"
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleInputChange}
                        placeholder="Entrez le nouveau mot de passe"
                      />
                      <span className="password-toggle" onClick={() => setShowNewPassword(!showNewPassword)}>
                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                      </span>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Confirmer le mot de passe</label>
                    <div className="password-input-container">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        className="form-input"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        placeholder="Confirmez le nouveau mot de passe"
                      />
                      <span className="password-toggle" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {user.role === 'admin' && (
            <div className="users-table-container">
              <h3>Gestion des Utilisateurs</h3>
              {loadingUsers ? (
                <div className="loading-users">Chargement des utilisateurs...</div>
              ) : (
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Email</th>
                      <th>Rôle</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers.map(userItem => (
                      <tr key={userItem.id}>
                        <td>{`${userItem.first_name} ${userItem.last_name}`}</td>
                        <td>{userItem.email}</td>
                        <td>
                          <span className={`role-badge role-${userItem.role}`}>
                            {userItem.role === 'admin' ? 'Administrateur' : 
                             userItem.role === 'manager' ? 'Gestionnaire' : 'Utilisateur'}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${userItem.is_active ? 'active' : 'inactive'}`}>
                            {userItem.is_active ? 'Actif' : 'Inactif'}
                          </span>
                        </td>
                        <td>
                          <button className="action-button edit-button">
                            <FaEdit />
                          </button>
                          <button 
                            className="action-button delete-button"
                            onClick={() => handleDeleteUser(userItem.id)}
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
          )}
        </div>
      </div>
      <RobotGreeter/>
    </div>
  );
};

export default ProfilePage;