import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import { saveSession } from "../api/auth";
import PasswordInput from "../components/PasswordInput";
import "../components/auth/auth.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setMessage("");
    try {
      const { data } = await api.post("/auth/login", form);
      saveSession(data);
      navigate("/dashboard");
    } catch (error) {
      const res = error.response;
      if (res?.status === 401) setMessage("E-mail ou mot de passe incorrect.");
      else if (res?.status === 422) setErrors(res.data.errors || {});
      else setMessage("Connexion impossible. Réessaie.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <Link to="/" className="auth-back">← Retour à l’accueil</Link>
        <h1>Connexion</h1>
        <p className="auth-sub">Accède à ton tableau de bord ScanTrack.</p>

        <label>
          E-mail
          <input type="email" value={form.email} onChange={set("email")} />
          {errors.email && <span className="auth-error">{errors.email[0]}</span>}
        </label>

        <label>
          Mot de passe
          <PasswordInput value={form.password} onChange={set("password")} autoComplete="current-password" />
          {errors.password && <span className="auth-error">{errors.password[0]}</span>}
        </label>

        {message && <p className="auth-error">{message}</p>}
        <button className="auth-btn" disabled={loading}>
          {loading ? "Connexion…" : "Se connecter"}
        </button>
        <p className="auth-switch">
          Pas de compte ? <Link to="/register">Créer un compte</Link>
        </p>
      </form>
    </div>
  );
}
