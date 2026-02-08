import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import { loginUser } from "../../services/api";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [enChargement, setEnChargement] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErreur("");
    setEnChargement(true);

    try {
      const response = await loginUser(email, motDePasse);

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      navigate("/DashboardPage");
    } catch (err) {
      console.error("Erreur de connexion:", err);
      setErreur(err.response?.data?.message || "Échec de la connexion. Veuillez réessayer.");
    } finally {
      setEnChargement(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Connexion CRM</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            className="login-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Mot de passe"
            className="login-input"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            required
          />
          <button type="submit" className="login-button" disabled={enChargement}>
            {enChargement ? "Connexion en cours..." : "Se connecter"}
          </button>
          {erreur && <p className="login-error">{erreur}</p>}
        </form>
      </div>
    </div>
  );
};

export default LoginPage;