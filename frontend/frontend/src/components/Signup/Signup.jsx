import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCamera, FaChevronRight, FaChevronLeft, FaArrowRight } from 'react-icons/fa';
import './Signup.css';
import { signupUser } from '../../services/api';

const SignupForm = ({ onLogin }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    bio: '',
    photo: null,
    role: 'user',
    is_active: true
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({
          ...formData,
          photo: file
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const validateStep = () => {
    const newErrors = {};
    
    if (step === 1) {
      if (!formData.firstName.trim()) newErrors.firstName = 'Le prénom est requis';
      if (!formData.lastName.trim()) newErrors.lastName = 'Le nom de famille est requis';
    }
    
    if (step === 2) {
      if (!formData.email) newErrors.email = 'L\'email est requis';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Veuillez entrer un email valide';
      }
    }
    
    if (step === 3) {
      if (!formData.password) newErrors.password = 'Le mot de passe est requis';
      else if (formData.password.length < 6) newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;

    setIsSubmitting(true);
    setApiError('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('firstName', formData.firstName);
      formDataToSend.append('lastName', formData.lastName);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('password', formData.password);
      formDataToSend.append('bio', formData.bio);
      formDataToSend.append('role', formData.role);
      formDataToSend.append('is_active', formData.is_active);
      if (formData.photo) {
        formDataToSend.append('photo', formData.photo);
      }

      const response = await signupUser(formDataToSend);
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      if (onLogin) {
        onLogin(response.data.user, response.data.token);
      }

      navigate('/ProfilePage');
    } catch (error) {
      console.error('Erreur d\'inscription:', error);
      setApiError(error.response?.data?.message || 'Échec de l\'inscription. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <div className="form-group">
              <label className="required">Prénom</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
              />
              {errors.firstName && <div className="error-message">{errors.firstName}</div>}
            </div>
            <div className="form-group">
              <label className="required">Nom de famille</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
              />
              {errors.lastName && <div className="error-message">{errors.lastName}</div>}
            </div>
          </>
        );
      case 2:
        return (
          <>
            <div className="photo-upload-container">
              <div className="photo-preview" onClick={() => fileInputRef.current.click()}>
                {formData.photo ? (
                  <img 
                    src={URL.createObjectURL(formData.photo)} 
                    alt="Aperçu du profil" 
                  />
                ) : (
                  <FaCamera size={24} color="#7f8c8d" />
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoChange}
                accept="image/*"
                className="photo-input"
              />
              <label onClick={() => fileInputRef.current.click()} className="upload-label">
                {formData.photo ? 'Changer la photo' : 'Télécharger une photo de profil'}
              </label>
            </div>
            <div className="form-group">
              <label className="required">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="exemple@domaine.com"
              />
              {errors.email && <div className="error-message">{errors.email}</div>}
            </div>
            <div className="form-group">
              <label>Téléphone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1234567890"
              />
            </div>
            <div className="form-group">
              <label>Type de compte</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="user">Utilisateur standard</option>
                <option value="admin">Administrateur</option>
                <option value="manager">Manager</option>
              </select>
            </div>
          </>
        );
      case 3:
        return (
          <>
            <div className="form-group">
              <label className="required">Mot de passe</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Au moins 6 caractères"
              />
              {errors.password && <div className="error-message">{errors.password}</div>}
            </div>
            <div className="form-group">
              <label className="required">Confirmer le mot de passe</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              {errors.confirmPassword && <div className="error-message">{errors.confirmPassword}</div>}
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea
                rows="3"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Parlez-nous de vous..."
              />
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="page-container">
      <div className="signup-form-container">
        <div className="progress-bar">
          <div className="progress-step">
            <div className={`step-circle ${step >= 1 ? 'active' : ''}`}>
              {step > 1 ? '✓' : '1'}
            </div>
            <span className={`step-label ${step >= 1 ? 'active' : ''}`}>Informations de base</span>
          </div>
          <div className="progress-step">
            <div className={`step-circle ${step >= 2 ? 'active' : ''}`}>
              {step > 2 ? '✓' : '2'}
            </div>
            <span className={`step-label ${step >= 2 ? 'active' : ''}`}>Coordonnées</span>
          </div>
          <div className="progress-step">
            <div className={`step-circle ${step >= 3 ? 'active' : ''}`}>
              {step > 3 ? '✓' : '3'}
            </div>
            <span className={`step-label ${step >= 3 ? 'active' : ''}`}>Sécurité</span>
          </div>
        </div>

        <h2 className="form-title">
          {step === 1 && 'Informations de base'}
          {step === 2 && 'Coordonnées'}
          {step === 3 && 'Sécurité du compte'}
        </h2>

        {apiError && <div className="error-message" style={{ textAlign: 'center', marginBottom: '20px' }}>{apiError}</div>}

        <form onSubmit={step === 3 ? handleSubmit : (e) => e.preventDefault()}>
          {renderStep()}

          <div className="button-container">
            {step > 1 && (
              <button type="button" className="secondary-button" onClick={prevStep}>
                <FaChevronLeft /> Retour
              </button>
            )}
            
            {step < 3 ? (
              <button type="button" className="primary-button" onClick={nextStep}>
                Suivant <FaChevronRight />
              </button>
            ) : (
              <button type="submit" className="primary-button" disabled={isSubmitting}>
                {isSubmitting ? 'Traitement en cours...' : 'Finaliser l\'inscription'} <FaArrowRight />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupForm;