import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api/client";
import { scanBaseUrl } from "../api/baseUrl";
import QrCard from "../components/myqr/QrCard";
import StyledQr from "../components/qrstyle/StyledQr";
import StyleEditor from "../components/qrstyle/StyleEditor";
import { designFromQr, designToPayload } from "../components/qrstyle/styleUtils";
import "../components/myqr/myqr.css";

// Adresse publique du serveur qui traite les scans (route /r/{code})
const SCAN_BASE = scanBaseUrl();

const fmtDate = (iso) =>
  new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function QrDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [design, setDesign] = useState(null);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError("");
    Promise.all([
      api.get(`/qr/${id}`),
      api.get("/scans/stats", { params: { qr_id: id } }),
      api.get("/scans", { params: { qr_id: id } }),
    ])
      .then(([qr, stats, scans]) => {
        if (cancelled) return;
        setData({ qr: qr.data, stats: stats.data, scans: scans.data.data });
        setName(qr.data.name);
        setContent(qr.data.content);
        setDesign(designFromQr(qr.data));
      })
      .catch((e) => {
        if (!cancelled) setError(e.response?.status === 404 ? "QR code introuvable." : "Impossible de charger ce QR code.");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <div className="myqr-page qrd-page">
        <p className="myqr-error">{error}</p>
        <Link to="/qr">← Retour à mes QR codes</Link>
      </div>
    );
  }
  if (!data || !design) return <p className="myqr-intro">Chargement…</p>;

  const { qr, stats, scans } = data;
  const editable = ["url", "text"].includes(qr.type);
  const byDay = stats.by_day.map((d) => ({ day: d.date.slice(5), scans: d.count }));
  const err = (key) => errors[key]?.[0];

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setSaved("");
    const body = { name, ...designToPayload(design) };
    if (editable) body.content = content;
    try {
      const { data: updated } = await api.patch(`/qr/${id}`, body);
      setData((cur) => ({ ...cur, qr: updated }));
      setSaved("Modifications enregistrées.");
    } catch (error) {
      if (error.response?.status === 422) setErrors(error.response.data.errors || {});
      else setSaved("Enregistrement impossible. Réessaie.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="myqr-page qrd-page">
      <Link to="/qr" className="qrd-back">← Mes QR codes</Link>
      <h2>Détail du QR code</h2>

      <QrCard qr={qr} detail={false} onUpdate={(updated) => setData((cur) => ({ ...cur, qr: updated }))} />

      <div className="qrd-grid">
        <section className="card qrd-card qrd-sticky">
          <h3>Aperçu</h3>
          <StyledQr
            link={qr.type === "wifi" && qr.content?.startsWith("WIFI:") ? qr.content : `${SCAN_BASE}/r/${qr.short_code}`}
            design={design}
          />
        </section>

        <form className="card qrd-card qrd-form" onSubmit={save}>
          <h3>Modifier ce QR code</h3>
          <label>
            Nom
            <input value={name} onChange={(e) => setName(e.target.value)} />
            {err("name") && <span className="myqr-error">{err("name")}</span>}
          </label>
          {editable ? (
            <label>
              {qr.type === "url" ? "Adresse de destination" : "Texte"}
              <input value={content} onChange={(e) => setContent(e.target.value)} />
              <span className="create-hint">
                Tu peux la changer à tout moment : le QR code déjà imprimé enverra vers la nouvelle adresse.
              </span>
              {err("content") && <span className="myqr-error">{err("content")}</span>}
            </label>
          ) : (
            <p className="create-hint">Les champs de ce type de QR code ne sont pas modifiables : seul le design l'est.</p>
          )}

          <StyleEditor design={design} onChange={setDesign} />

          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <button className="create-btn" disabled={saving}>
              {saving ? "Enregistrement…" : "Enregistrer les modifications"}
            </button>
            {saved && <span className="qrd-ok">{saved}</span>}
          </div>
        </form>
      </div>

      <section className="card qrd-card">
        <h3>Scans par jour</h3>
        {byDay.length === 0 ? (
          <p className="hist-empty">Aucun scan pour l'instant.</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={byDay}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="scans" stroke="#F97316" strokeWidth={2} fill="#F97316" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        )}
        {stats.by_zone.length > 0 && (
          <ul className="qrd-zones">
            {stats.by_zone.map((z) => (
              <li key={z.country}>
                <span>{z.country}</span>
                <strong>{z.count}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>

      <h3 style={{ marginTop: 24 }}>Derniers scans</h3>
      {scans.length === 0 ? (
        <p className="hist-empty">Aucun scan pour l'instant.</p>
      ) : (
        <div className="hist-table-wrap">
          <table className="hist-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Adresse IP</th>
                <th>Pays</th>
                <th>Ville</th>
                <th>Appareil</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((s) => (
                <tr key={s.id}>
                  <td>{fmtDate(s.scanned_at)}</td>
                  <td>{s.ip_address}</td>
                  <td>{s.country || "—"}</td>
                  <td>{s.city || "—"}</td>
                  <td>{s.device || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p style={{ marginTop: 12 }}>
        <Link to={`/historique?qr=${qr.id}`}>Voir tout l'historique de ce QR code →</Link>
      </p>
    </div>
  );
}
