import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { 
  FaTachometerAlt, 
  FaUser, 
  FaShoppingCart, 
  FaRegHandshake, 
  FaHandsHelping, 
  FaTasks, 
  FaSignOutAlt,
  FaBox,
  FaUserCircle,
  FaIdCard,
  FaFileInvoice,
  FaBullhorn,
  FaFileAlt,
  FaStickyNote,
  FaMoneyBillAlt,
  FaShoppingBasket
} from "react-icons/fa";
import "./Sidebar.css";

const Sidebar = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    first_name: 'User',
    last_name: '',
    role: 'User'
  });

  useEffect(() => {
    const loadUserData = () => {
      const data = JSON.parse(localStorage.getItem('user')) || {
        first_name: 'User',
        last_name: '',
        role: 'User'
      };
      setUserData(data);
    };

    loadUserData();

    const handleStorageChange = (e) => {
      if (e.key === 'user') {
        loadUserData();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    const interval = setInterval(loadUserData, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate("/LoginPage");
  };

  return (
    <div className="sidebar-container">
      <div>
        <div className="profile-section">
          <div className="profile-icon">
            <FaUserCircle />
          </div>
          <div className="profile-info">
            <div className="profile-name">{`${userData.first_name || 'User'} ${userData.last_name || ''}`}</div>
            <div className="profile-role">{userData.role || 'User'}</div>
          </div>
        </div>
        <ul className="menu-list">
          <MenuItem to="/DashboardPage" icon={<FaTachometerAlt />} title="Dashboard" />
          <MenuItem to="/ProspectPage" icon={<FaRegHandshake />} title="Prospect" />
          <MenuItem to="/ClientPage" icon={<FaUser />} title="Client" />
          <MenuItem to="/ArticlePage" icon={<FaBox />} title="Article" />
          <MenuItem to="/DevisPage" icon={<FaFileInvoice />} title="Devis" />
          <MenuItem to="/VentePage" icon={<FaShoppingCart />} title="Vente" />
          <MenuItem to="/InteractionsPage" icon={<FaHandsHelping />} title="Interaction" />
          <MenuItem to="/TachesPage" icon={<FaTasks />} title="Tâche" />
          <MenuItem to="/ProfilePage" icon={<FaIdCard />} title="Profile" />
        </ul>
      </div>
      <div className="logout" onClick={handleLogout}>
        <div className="icon-container"><FaSignOutAlt /></div>
        <span className="menu-title">Déconnexion</span>
      </div>
    </div>
  );
};

const MenuItem = ({ to, icon, title }) => (
  <li>
    <NavLink to={to} className={({ isActive }) => isActive ? "menu-item-link active" : "menu-item-link"}>
      <div className="icon-container">{icon}</div>
      <span className="menu-title">{title}</span>
    </NavLink>
  </li>
);

export default Sidebar;