Une application CRM complète développée avec React + Vite (frontend moderne) et Node.js/Express (backend) pour la gestion commerciale intégrée.

✨ Fonctionnalités Premium
👥 Gestion des Relations Client
✅ Base clientèle complète avec historique détaillé

✅ Pipeline prospects avec suivi de conversion

✅ Interactions multi-canaux (appels, rendez-vous)

✅ Profils enrichis avec photos et documents

💼 Cycle de Vente Complet

✅ Catalogue articles avec gestion des stocks

✅ Devis professionnels avec templates personnalisés

✅ Suivi des ventes du devis à la facturation

✅ Gestion des tâches avec diagramme de Gantt

✅ Calendrier interactif pour la planification
📊 Analytics & Reporting
✅ Dashboard dynamique avec Chart.js

✅ Export PDF/Excel des données

✅ Impression directe des devis/factures

✅ Tableaux de bord personnalisables par rôle

✅ Statistiques en temps réel

🏗️ Architecture Technique Avancée
Frontend (React 19 + Vite)
⚡ Vite - Build tool ultra-rapide

⚛️ React 19 - Dernière version avec nouvelles API

🎨 Styled Components v6 - Styles CSS-in-JS performants

🚦 React Router v7 - Navigation moderne

📊 Chart.js + React-Chartjs-2 - Visualisations avancées

🗓️ React Big Calendar - Calendrier professionnel

📈 Gantt-task-react - Diagrammes de Gantt

🖨️ React-To-Print + jsPDF - Génération PDF

📁 XLSX - Export Excel natif

🎭 Framer Motion - Animations fluides

✨ Lottie React - Animations vectorielles

🔔 React Toastify - Système de notifications

🎯 React Icons - Bibliothèque d'icônes complète

Backend (Node.js/Express)
🟢 Node.js + Express - API REST performante

🗄️ MySQL + Sequelize - ORM moderne pour MySQL

🔐 JWT + bcryptjs - Authentification sécurisée

📁 Multer - Gestion avancée des uploads

🛡️ Suite de sécurité complète :

Helmet (headers sécurisés)

CORS (contrôle d'accès)

Rate Limiting (protection DDOS)

XSS Clean (protection XSS)

HPP (protection pollution paramètres)

Express Validator (validation)

Express Mongo Sanitize (nettoyage données)

📝 Morgan - Logging structuré

🔧 Nodemon - Hot-reload développement

🚀 Installation & Configuration
Prérequis Système
bash
Node.js 18+ (recommandé 20+)
MySQL 8.0+
npm 9+ ou yarn 1.22+
1. Clone & Setup Initial
bash
# Cloner le projet
git clone https://github.com/votre-username/crm-app.git
cd crm-app

# Installer les dépendances backend
cd backend
npm install

# Installer les dépendances frontend
cd ../frontend
npm install
2. Configuration Base de Données MySQL
sql
-- Créer la base de données
CREATE DATABASE crm_database 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Créer l'utilisateur
CREATE USER 'crm_user'@'localhost' IDENTIFIED BY 'VotreMotDePasse123';
GRANT ALL PRIVILEGES ON crm_database.* TO 'crm_user'@'localhost';
FLUSH PRIVILEGES;

-- Vérifier la création
SHOW GRANTS FOR 'crm_user'@'localhost';
3. Configuration Backend (.env)
env
# ============ SERVER ============
PORT=5000
NODE_ENV=development
BASE_URL=http://localhost:5000
FRONTEND_URL=http://localhost:5173

# ============ DATABASE MYSQL ============
DB_HOST=localhost
DB_PORT=3306
DB_NAME=crm_database
DB_USER=crm_user
DB_PASSWORD=VotreMotDePasse123
DB_DIALECT=mysql

# ============ AUTHENTICATION ============
JWT_SECRET=votre_super_secret_jwt_minimum_32_caracteres
JWT_EXPIRES_IN=7d
JWT_COOKIE_EXPIRES=7

# ============ FILE UPLOADS ============
UPLOAD_PATH=./config/uploads
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf

# ============ RATE LIMITING ============
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=1000

# ============ EMAIL (optionnel) ============
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre_email@gmail.com
SMTP_PASSWORD=votre_mot_de_passe_app
4. Configuration Frontend (.env)
env
# URL de l'API backend
VITE_API_URL=http://localhost:5000/api

# Nom de l'application
VITE_APP_NAME=CRM ISCT-GROUP
VITE_APP_VERSION=1.0.0

# Configuration des features
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DEBUG=true

# URLs
VITE_FRONTEND_URL=http://localhost:5173
VITE_BACKEND_URL=http://localhost:5000
5. Démarrer l'Application
bash
# Terminal 1 - Backend (port 5000)
cd backend
npm run dev  # Avec nodemon pour le hot-reload

# Terminal 2 - Frontend (port 5173)
cd frontend
npm run dev  # Vite dev server