import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import { clearSession } from "../api/auth";
import PasswordInput from "../components/PasswordInput";
import "../components/profile/profile.css";

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const initialsOf = (name = "") =>
  name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const firstError = (errors, key) =>
  errors[key]?.[0] ? <span className="profile-error">{errors[key][0]}</span> : null;

// Garde l'utilisateur à jour dans le navigateur et prévient le menu du haut
function saveUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
  window.dispatchEvent(new Event("user-updated"));
}

const emptyPwd = { current_password: "", password: "", password_confirmation: "" };

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loadError, setLoadError] = useState("");

  const [info, setInfo] = useState({ name: "", username: "", email: "" });
  const [infoErrors, setInfoErrors] = useState({});
  const [infoMsg, setInfoMsg] = useState("");

  const [pwd, setPwd] = useState(emptyPwd);
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdMsg, setPwdMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/profile")
      .then(({ data }) => {
        setUser(data.user);
        setStats(data.stats);
        setInfo({ name: data.user.name || "", username: data.user.username || "", email: data.user.email || "" });
      })
      .catch(() => setLoadError("Impossible de charger ton profil. Réessaie."));
  }, []);

  const field = (obj, setObj, key) => (e) => setObj({ ...obj, [key]: e.target.value });

  const saveInfo = async (e) => {
    e.preventDefault();
    setSaving(true);
    setInfoErrors({});
    setInfoMsg("");
    try {
      const { data } = await api.put("/profile", info);
      setUser(data.user);
      saveUser(data.user);
      setInfoMsg("Profil mis à jour.");
    } catch (error) {
      if (error.response?.status === 422) setInfoErrors(error.response.data.errors || {});
      else setInfoMsg("Mise à jour impossible. Réessaie.");
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setSaving(true);
    setPwdErrors({});
    setPwdMsg("");
    try {
      await api.put("/profile", pwd);
      setPwd(emptyPwd);
      setPwdMsg("Mot de passe modifié.");
    } catch (error) {
      if (error.response?.status === 422) setPwdErrors(error.response.data.errors || {});
      else setPwdMsg("Modification impossible. Réessaie.");
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // le jeton est peut-être déjà invalide : on déconnecte quand même
    }
    clearSession();
    navigate("/login");
  };

  if (loadError) return <p className="profile-error">{loadError}</p>;
  if (!user) return <p className="profile-hint">Chargement…</p>;

  return (
    <div className="profile-page">
      <h2>Mon profil</h2>

      <section className="profile-hero">
        <div className="profile-avatar">{initialsOf(user.name)}</div>
        <div>
          <h3>{user.name}</h3>
          <p>@{user.username} · {user.email}</p>
          <p>Membre depuis le {fmtDate(user.created_at)}</p>
        </div>
      </section>

      <div className="profile-stats">
        <div className="profile-stat">
          <span>QR codes créés</span>
          <strong>{stats.qr_total}</strong>
        </div>
        <div className="profile-stat">
          <span>Scans au total</span>
          <strong>{stats.scans_total}</strong>
        </div>
        <div className="profile-stat">
          <span>QR codes actifs</span>
          <strong>{stats.qr_active}</strong>
        </div>
      </div>

      <form className="card profile-card profile-form" onSubmit={saveInfo}>
        <h3>Informations personnelles</h3>
        <div className="profile-grid">
          <label>
            Nom complet
            <input value={info.name} onChange={field(info, setInfo, "name")} />
            {firstError(infoErrors, "name")}
          </label>
          <label>
            Nom d'utilisateur
            <input value={info.username} onChange={field(info, setInfo, "username")} />
            {firstError(infoErrors, "username")}
          </label>
          <label className="profile-wide">
            Adresse e-mail
            <input type="email" value={info.email} onChange={field(info, setInfo, "email")} />
            {firstError(infoErrors, "email")}
          </label>
        </div>
        <div className="profile-actions">
          <button className="create-btn" disabled={saving}>Enregistrer</button>
          {infoMsg && <span className="profile-ok">{infoMsg}</span>}
        </div>
      </form>

      <form className="card profile-card profile-form" onSubmit={savePassword}>
        <h3>Sécurité</h3>
        <div className="profile-grid">
          <label className="profile-wide">
            Mot de passe actuel
            <PasswordInput value={pwd.current_password} onChange={field(pwd, setPwd, "current_password")} autoComplete="current-password" />
            {firstError(pwdErrors, "current_password")}
          </label>
          <label>
            Nouveau mot de passe (8 caractères minimum)
            <PasswordInput value={pwd.password} onChange={field(pwd, setPwd, "password")} autoComplete="new-password" />
            {firstError(pwdErrors, "password")}
          </label>
          <label>
            Confirmer le nouveau mot de passe
            <PasswordInput value={pwd.password_confirmation} onChange={field(pwd, setPwd, "password_confirmation")} autoComplete="new-password" />
          </label>
        </div>
        <div className="profile-actions">
          <button className="create-btn" disabled={saving}>Modifier le mot de passe</button>
          {pwdMsg && <span className="profile-ok">{pwdMsg}</span>}
        </div>

        <div className="profile-2fa">
          <div>
            <strong>Authentification à deux facteurs</strong>
            <p className="profile-hint">Ajoute une seconde étape à la connexion, avec un code à usage unique.</p>
          </div>
          <span className="badge badge-gray">Bientôt disponible</span>
        </div>
      </form>

      <div className="profile-logout">
        <button type="button" className="btn-outline auth-btn-outline" onClick={logout}>Se déconnecter</button>
      </div>
    </div>
  );
}
