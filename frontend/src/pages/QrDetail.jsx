import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api/client";
import QrCard from "../components/myqr/QrCard";
import QrPreview from "../components/create/QrPreview";
import "../components/myqr/myqr.css";

// Adresse publique du serveur qui traite les scans (route /r/{code})
const SCAN_BASE = import.meta.env.VITE_SCAN_BASE_URL || "http://127.0.0.1:8000";

const fmtDate = (iso) =>
  new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function QrDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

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
        if (!cancelled) setData({ qr: qr.data, stats: stats.data, scans: scans.data.data });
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
  if (!data) return <p className="myqr-intro">Chargement…</p>;

  const { qr, stats, scans } = data;
  const byDay = stats.by_day.map((d) => ({ day: d.date.slice(5), scans: d.count }));

  return (
    <div className="myqr-page qrd-page">
      <Link to="/qr" className="qrd-back">← Mes QR codes</Link>
      <h2>Détail du QR code</h2>

      <QrCard qr={qr} detail={false} onUpdate={(updated) => setData((d) => ({ ...d, qr: updated }))} />

      <div className="qrd-grid">
        <section className="card qrd-card">
          <h3>Aperçu</h3>
          <QrPreview link={`${SCAN_BASE}/r/${qr.short_code}`} fg={qr.foreground_color} bg={qr.background_color} />
        </section>

        <section className="card qrd-card">
          <h3>Scans par jour</h3>
          {byDay.length === 0 ? (
            <p className="hist-empty">Aucun scan pour l'instant.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={byDay}>
                <CartesianGrid stroke="#EEF2F7" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="scans" stroke="#06B6D4" strokeWidth={2} fill="#38BDF8" fillOpacity={0.2} />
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
      </div>

      <h3>Derniers scans</h3>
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
