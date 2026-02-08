import React from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar/Sidebar";
import RobotGreeter from "./components/RobotGreeter/RobotGreeter";
import Login from "./components/Login/Login";
import Signup from "./components/Signup/Signup";
import Dashboard from "./components/Dashboard/Dashboard";
import Clients from "./components/Clients/Clients";
import Prospects from "./components/Prospects/Prospects";
import Articles from "./components/Articles/Articles";
import Vente from "./components/Vente/Vente";
import Devis from "./components/Devis/Devis";
import Interactions from "./components/Interactions/Interactions";
import Profile from "./components/Profile/Profile";
import Taches from "./components/Taches/Taches";

// Layout component for authenticated routes
const Layout = ({ children }) => {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
      <RobotGreeter />
    </div>
  );
};

// Protected Route component
const ProtectedRoute = ({ element }) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    return <Navigate to="/LoginPage" replace />;
  }
  
  return element;
};

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/LoginPage" element={<Login />} />
        <Route path="/SignupPage" element={<Signup />} />
        
        {/* Protected Routes with Layout */}
        <Route path="/" element={
          <ProtectedRoute element={
            <Layout>
              <Dashboard />
            </Layout>
          } />
        } />
        
        <Route path="/DashboardPage" element={
          <ProtectedRoute element={
            <Layout>
              <Dashboard />
            </Layout>
          } />
        } />
        
        <Route path="/ClientPage" element={
          <ProtectedRoute element={
            <Layout>
              <Clients />
            </Layout>
          } />
        } />
        
        <Route path="/ProspectPage" element={
          <ProtectedRoute element={
            <Layout>
              <Prospects />
            </Layout>
          } />
        } />
        
        <Route path="/ArticlePage" element={
          <ProtectedRoute element={
            <Layout>
              <Articles />
            </Layout>
          } />
        } />
        
        <Route path="/VentePage" element={
          <ProtectedRoute element={
            <Layout>
              <Vente />
            </Layout>
          } />
        } />
        
        <Route path="/DevisPage" element={
          <ProtectedRoute element={
            <Layout>
              <Devis />
            </Layout>
          } />
        } />
        
        <Route path="/InteractionsPage" element={
          <ProtectedRoute element={
            <Layout>
              <Interactions />
            </Layout>
          } />
        } />
        
        <Route path="/ProfilePage" element={
          <ProtectedRoute element={
            <Layout>
              <Profile />
            </Layout>
          } />
        } />
        
        <Route path="/TachesPage" element={
          <ProtectedRoute element={
            <Layout>
              <Taches />
            </Layout>
          } />
        } />
        
        {/* Redirect to Login if no route matches */}
        <Route path="*" element={<Navigate to="/LoginPage" replace />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;