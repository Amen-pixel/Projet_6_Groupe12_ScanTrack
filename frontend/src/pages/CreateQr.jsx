import { useState } from "react";
import api from "../api/client";
import QrPreview from "../components/create/QrPreview";
import "../components/create/create.css";

// Adresse publique du serveur qui traite les scans (route /r/{code})
const SCAN_BASE = import.meta.env.VITE_SCAN_BASE_URL || "http://127.0.0.1:8000";

const empty = { name: "", type: "url", content: "", max_scans: "" };

export default function CreateQr() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [created, setCreated] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const err = (key) => errors[key]?.[0];

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setMessage("");

    // La limite est envoyée seulement si elle est remplie (vide = illimité)
    const body = { name: form.name, type: form.type, content: form.content };
    if (form.max_scans !== "") body.max_scans = Number(form.max_scans);

    try {
      const { data } = await api.post("/qr", body);
      setCreated(data);
      setForm(empty);
    } catch (error) {
      const status = error.response?.status;
      if (status === 422) setErrors(error.response.data.errors || {});
      else if (status === 401) setMessage("Tu dois être connecté pour créer un QR code.");
      else setMessage("Impossible de créer le QR code. Réessaie.");
    } finally {
      setLoading(false);
    }
  };

  const link = created ? `${SCAN_BASE}/r/${created.short_code}` : "";

  return (
    <div className="create-page">
      <h2>Créer un QR code</h2>
      <div className="create-grid">
        <form className="create-form" onSubmit={submit}>
          <label>
            Nom
            <input value={form.name} onChange={set("name")} placeholder="Ex. : Site du restaurant" />
            {err("name") && <span className="create-error">{err("name")}</span>}
          </label>

          <label>
            Type
            <select value={form.type} onChange={set("type")}>
              <option value="url">Lien (URL)</option>
              <option value="text">Texte</option>
            </select>
          </label>

          <label>
            {form.type === "url" ? "Adresse web" : "Texte"}
            <input
              value={form.content}
              onChange={set("content")}
              placeholder={form.type === "url" ? "https://exemple.com" : "Votre texte"}
            />
            {err("content") && <span className="create-error">{err("content")}</span>}
          </label>

          <label>
            Limite de scans (facultatif)
            <input type="number" min="1" value={form.max_scans} onChange={set("max_scans")} />
            <span className="create-hint">Laisser vide pour un nombre de scans illimité.</span>
            {err("max_scans") && <span className="create-error">{err("max_scans")}</span>}
          </label>

          {message && <p className="create-error">{message}</p>}
          <button className="create-btn" disabled={loading}>
            {loading ? "Création…" : "Créer le QR code"}
          </button>
        </form>

        {created && (
          <div className="create-result">
            <h3>QR code créé : {created.name}</h3>
            <QrPreview link={link} />
            <p className="create-link">{link}</p>
          </div>
        )}
      </div>
    </div>
  );
}
