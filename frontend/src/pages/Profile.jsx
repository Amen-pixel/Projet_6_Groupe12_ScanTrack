import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { clearSession } from "../api/auth";
import "../components/auth/auth.css";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));

  useEffect(() => {
    api.get("/auth/me").then(({ data }) => setUser(data.user)).catch(() => {});
  }, []);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // le jeton est peut-être déjà invalide : on déconnecte quand même
    }
    clearSession();
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: 400 }}>
      <h2>Mon profil</h2>
      {user && (
        <p className="auth-info">
          <strong>Nom :</strong> {user.name}
          <br />
          <strong>E-mail :</strong> {user.email}
        </p>
      )}
      <button className="auth-btn auth-btn-outline" onClick={logout}>
        Se déconnecter
      </button>
    </div>
  );
}
