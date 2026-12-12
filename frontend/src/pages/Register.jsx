import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import { saveSession } from "../api/auth";
import PasswordInput from "../components/PasswordInput";
import "../components/auth/auth.css";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", password_confirmation: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const err = (key) => errors[key]?.[0];

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setMessage("");
    try {
      const { data } = await api.post("/auth/register", form);
      saveSession(data);
      navigate("/dashboard");
    } catch (error) {
      const res = error.response;
      if (res?.status === 422) setErrors(res.data.errors || {});
      else setMessage("Inscription impossible. Réessaie.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <Link to="/" className="auth-back">← Retour à l’accueil</Link>
        <h1>Créer un compte</h1>
        <p className="auth-sub">Quelques secondes pour commencer.</p>

        <label>
          Nom
          <input value={form.name} onChange={set("name")} />
          {err("name") && <span className="auth-error">{err("name")}</span>}
        </label>

        <label>
          E-mail
          <input type="email" value={form.email} onChange={set("email")} />
          {err("email") && <span className="auth-error">{err("email")}</span>}
        </label>

        <label>
          Mot de passe (8 caractères minimum)
          <PasswordInput value={form.password} onChange={set("password")} autoComplete="new-password" />
          {err("password") && <span className="auth-error">{err("password")}</span>}
        </label>

        <label>
          Confirmer le mot de passe
          <PasswordInput value={form.password_confirmation} onChange={set("password_confirmation")} autoComplete="new-password" />
        </label>

        {message && <p className="auth-error">{message}</p>}
        <button className="auth-btn" disabled={loading}>
          {loading ? "Création…" : "Créer mon compte"}
        </button>
        <p className="auth-switch">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </form>
    </div>
  );
}
