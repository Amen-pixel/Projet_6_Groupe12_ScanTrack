import { useState } from "react";
import api from "../api/client";
import QrPreview from "../components/create/QrPreview";
import "../components/create/create.css";

// Adresse publique du serveur qui traite les scans (route /r/{code})
const SCAN_BASE = import.meta.env.VITE_SCAN_BASE_URL || "http://127.0.0.1:8000";

const TYPES = [
  ["url", "Lien (URL)"],
  ["text", "Texte"],
  ["email", "E-mail"],
  ["sms", "SMS"],
  ["wifi", "WiFi"],
  ["vcard", "Carte de contact (vCard)"],
];

// Champs affichés pour chaque type de QR code
const FIELDS = {
  url: [{ key: "content", label: "Adresse web", placeholder: "https://exemple.com" }],
  text: [{ key: "content", label: "Texte", placeholder: "Votre texte" }],
  email: [
    { key: "to", label: "Adresse e-mail du destinataire", type: "email" },
    { key: "subject", label: "Objet (facultatif)" },
    { key: "body", label: "Message (facultatif)" },
  ],
  sms: [
    { key: "phone", label: "Numéro de téléphone", placeholder: "+229 01 23 45 67" },
    { key: "message", label: "Message (facultatif)" },
  ],
  wifi: [
    { key: "ssid", label: "Nom du réseau WiFi" },
    { key: "password", label: "Mot de passe (facultatif)" },
    { key: "security", label: "Sécurité", options: [["WPA", "WPA/WPA2"], ["WEP", "WEP"], ["nopass", "Aucune"]] },
  ],
  vcard: [
    { key: "first_name", label: "Prénom" },
    { key: "last_name", label: "Nom" },
    { key: "phone", label: "Téléphone" },
    { key: "email", label: "E-mail", type: "email" },
    { key: "company", label: "Entreprise" },
  ],
};

const empty = {
  name: "",
  type: "url",
  max_scans: "",
  foreground_color: "#000000",
  background_color: "#FFFFFF",
  security: "WPA",
};

// Luminosité d'une couleur (pour vérifier que le QR restera lisible)
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

export default function CreateQr() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [created, setCreated] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const err = (key) => errors[key]?.[0];

  const fg = form.foreground_color;
  const bg = form.background_color;
  const lowContrast = contrast(fg, bg) < 3 || lum(fg) > lum(bg);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setMessage("");

    const body = {
      name: form.name,
      type: form.type,
      foreground_color: fg,
      background_color: bg,
    };
    if (form.max_scans !== "") body.max_scans = Number(form.max_scans);
    // On n'envoie que les champs du type choisi, et seulement s'ils sont remplis
    FIELDS[form.type].forEach(({ key }) => {
      if (form[key]) body[key] = form[key];
    });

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
              {TYPES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          {FIELDS[form.type].map((f) => (
            <label key={f.key}>
              {f.label}
              {f.options ? (
                <select value={form[f.key] || ""} onChange={set(f.key)}>
                  {f.options.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type || "text"}
                  value={form[f.key] || ""}
                  onChange={set(f.key)}
                  placeholder={f.placeholder}
                />
              )}
              {err(f.key) && <span className="create-error">{err(f.key)}</span>}
            </label>
          ))}

          <div className="create-colors">
            <label>
              Couleur des points
              <input type="color" value={fg} onChange={set("foreground_color")} />
            </label>
            <label>
              Couleur du fond
              <input type="color" value={bg} onChange={set("background_color")} />
            </label>
          </div>
          {lowContrast && (
            <p className="create-error">
              Attention : le QR risque de ne pas se scanner. Mets une couleur foncée sur un fond clair.
            </p>
          )}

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
            <QrPreview link={link} fg={created.foreground_color} bg={created.background_color} />
            <p className="create-link">{link}</p>
          </div>
        )}
      </div>
    </div>
  );
}
