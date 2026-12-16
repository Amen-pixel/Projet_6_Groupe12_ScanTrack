import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client";
import { scanBaseUrl } from "../../api/baseUrl";

// Adresse publique du serveur qui traite les scans (route /r/{code})
const SCAN_BASE = scanBaseUrl();
const TYPES = { url: "Lien", text: "Texte", email: "E-mail", sms: "SMS", wifi: "WiFi", vcard: "Carte de contact", whatsapp: "WhatsApp" };

export default function QrCard({ qr, onUpdate, detail = true }) {
  const [draft, setDraft] = useState(qr.max_scans ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Envoie une modification à l'API (limite ou activation)
  const update = async (body) => {
    setSaving(true);
    setError("");
    try {
      const { data } = await api.patch(`/qr/${qr.id}`, body);
      onUpdate(data);
      setDraft(data.max_scans ?? "");
    } catch (e) {
      setError(e.response?.data?.errors?.max_scans?.[0] || "Modification impossible. Réessaie.");
    } finally {
      setSaving(false);
    }
  };

  // Un champ vide veut dire « illimité »
  const saveLimit = () => update({ max_scans: draft === "" ? null : Number(draft) });
  const changed = String(draft) !== String(qr.max_scans ?? "");
  const percent = qr.max_scans ? Math.min(100, Math.round((qr.scan_count / qr.max_scans) * 100)) : 0;
  const remaining = qr.max_scans ? Math.max(0, qr.max_scans - qr.scan_count) : null;

  return (
    <article className="myqr-card">
      <div className="myqr-head">
        <h3>{qr.name}</h3>
        <span className={`myqr-badge ${qr.is_active ? "on" : "off"}`}>
          {qr.is_active ? "Actif" : "Désactivé"}
        </span>
      </div>
      <p className="myqr-meta">
        {TYPES[qr.type] || qr.type} ·{" "}
        {qr.type === "wifi" && qr.content?.startsWith("WIFI:")
          ? "connexion directe au réseau (scan non compté)"
          : `${SCAN_BASE}/r/${qr.short_code}`}
      </p>
      <p>
        {qr.scan_count} scan(s)
        {qr.max_scans ? ` sur ${qr.max_scans} · ${remaining} restant(s)` : " · illimité"}
      </p>
      {qr.max_scans ? (
        <div className="myqr-bar">
          <span style={{ width: `${percent}%` }} />
        </div>
      ) : null}

      <div className="myqr-actions">
        <label>
          Limite de scans
          <input
            type="number"
            min="1"
            value={draft}
            placeholder="Illimité"
            onChange={(e) => setDraft(e.target.value)}
          />
        </label>
        <button type="button" onClick={saveLimit} disabled={saving || !changed}>
          Enregistrer
        </button>
        <button type="button" onClick={() => update({ is_active: !qr.is_active })} disabled={saving}>
          {qr.is_active ? "Désactiver" : "Activer"}
        </button>
        {detail && <Link to={`/qr/${qr.id}`}>Voir le détail</Link>}
        <Link to={`/historique?qr=${qr.id}`}>Voir l'historique</Link>
      </div>
      {error && <p className="myqr-error">{error}</p>}
    </article>
  );
}
