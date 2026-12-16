import { useState } from "react";
import api from "../api/client";
import { scanBaseUrl } from "../api/baseUrl";
import StyledQr from "../components/qrstyle/StyledQr";
import StyleEditor from "../components/qrstyle/StyleEditor";
import { DEFAULT_DESIGN, designToPayload } from "../components/qrstyle/styleUtils";
import "../components/create/create.css";

// Adresse publique du serveur qui traite les scans (route /r/{code})
const SCAN_BASE = scanBaseUrl();

const TYPES = [
  ["url", "Lien (URL)"],
  ["text", "Texte"],
  ["email", "E-mail"],
  ["sms", "SMS"],
  ["whatsapp", "WhatsApp"],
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
  whatsapp: [
    { key: "phone", label: "Numéro WhatsApp (avec l'indicatif du pays)", placeholder: "+229 01 23 45 67", type: "tel" },
    { key: "message", label: "Message pré-rempli (facultatif)", placeholder: "Bonjour ! Je vous écris depuis votre QR code…" },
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

const emptyForm = { name: "", type: "url", max_scans: "", security: "WPA" };

export default function CreateQr() {
  const [form, setForm] = useState(emptyForm);
  const [design, setDesign] = useState(DEFAULT_DESIGN);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [created, setCreated] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    setCreated(null);
  };
  const changeDesign = (next) => {
    setDesign(next);
    setCreated(null);
  };
  const err = (key) => errors[key]?.[0];

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setMessage("");

    const body = { name: form.name, type: form.type, ...designToPayload(design) };
    if (form.max_scans !== "") body.max_scans = Number(form.max_scans);
    // On n'envoie que les champs du type choisi, et seulement s'ils sont remplis
    FIELDS[form.type].forEach(({ key }) => {
      if (form[key]) body[key] = form[key];
    });

    try {
      const { data } = await api.post("/qr", body);
      setCreated(data);
      setForm(emptyForm);
    } catch (error) {
      const status = error.response?.status;
      if (status === 422) setErrors(error.response.data.errors || {});
      else if (status === 401) setMessage("Tu dois être connecté pour créer un QR code.");
      else setMessage("Impossible de créer le QR code. Réessaie.");
    } finally {
      setLoading(false);
    }
  };

  // WiFi : le QR encode directement les paramètres du réseau (connexion en un appui au scan)
  const wifiPayload = (q) => q?.type === "wifi" && typeof q.content === "string" && q.content.startsWith("WIFI:");
  const link = created ? (wifiPayload(created) ? created.content : `${SCAN_BASE}/r/${created.short_code}`) : `${SCAN_BASE}/r/apercu`;

  return (
    <div className="create-page" style={{ maxWidth: 1100 }}>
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

          <label>
            Limite de scans (facultatif)
            <input type="number" min="1" value={form.max_scans || ""} onChange={set("max_scans")} />
            <span className="create-hint">Laisser vide pour un nombre de scans illimité.</span>
            {err("max_scans") && <span className="create-error">{err("max_scans")}</span>}
          </label>

          <StyleEditor design={design} onChange={changeDesign} />

          {message && <p className="create-error">{message}</p>}
          <button className="create-btn" disabled={loading}>
            {loading ? "Création…" : "Créer le QR code"}
          </button>
        </form>

        <aside className="create-result create-sticky">
          <h3>{created ? `QR code créé : ${created.name}` : "Aperçu en direct"}</h3>
          <StyledQr link={link} design={design} />
          {created ? (
            wifiPayload(created) ? (
              <p className="create-hint">Ce QR code connecte directement au réseau WiFi au scan — ces scans ne sont pas comptés dans les statistiques.</p>
            ) : (
              <p className="create-link">{link}</p>
            )
          ) : (
            <p className="create-hint">Aperçu : le vrai lien est généré à la création.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
