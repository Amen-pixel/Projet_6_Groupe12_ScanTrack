import { useState } from "react";

const initialQrs = [
  { id: 1, nom: "QR Menu Restaurant", max_scans: 100, scans_effectues: 45, is_active: true },
  { id: 2, nom: "QR Event 2026", max_scans: 50, scans_effectues: 50, is_active: false },
  { id: 3, nom: "QR Promo", max_scans: 200, scans_effectues: 12, is_active: true },
];

export default function MyQr() {
  const [qrs, setQrs] = useState(initialQrs);
  const [selected, setSelected] = useState(null);

  const toggle = (id) => {
    setQrs(qrs.map(q => q.id === id ? { ...q, is_active: !q.is_active } : q));
  };

  const changeLimit = (id, value) => {
    setQrs(qrs.map(q => q.id === id ? { ...q, max_scans: Number(value) } : q));
  };

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h1>Mes QR Codes</h1>
      <p>Gérez vos QR codes : limite de scans, activation, historique.</p>

      {qrs.map(q => (
        <div key={q.id} style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 12 }}>
          <h3>{q.nom}</h3>
          <p>{q.scans_effectues} / {q.max_scans} scans — {q.is_active ? "✅ Actif" : "⏸️ Désactivé"}</p>

          <label>Limite max : </label>
          <input
            type="number"
            value={q.max_scans}
            onChange={(e) => changeLimit(q.id, e.target.value)}
            style={{ width: 80, padding: 6, marginRight: 10 }}
          />

          <button onClick={() => toggle(q.id)} style={{ padding: "8px 12px", borderRadius: 8, cursor: "pointer" }}>
            {q.is_active ? "Désactiver" : "Activer"}
          </button>

          <button onClick={() => setSelected(q.id === selected ? null : q.id)} style={{ padding: "8px 12px", borderRadius: 8, marginLeft: 8, cursor: "pointer" }}>
            Voir détail
          </button>

          {selected === q.id && (
            <div style={{ marginTop: 12, background: "#f6f6f6", padding: 12, borderRadius: 8 }}>
              <b>Historique (mock)</b>
              <p>2026-12-01 10:00 — Cotonou — 197.0.0.1</p>
              <p>2026-12-01 11:30 — Calavi — 197.0.0.2</p>
              <p><i>Branchera le vrai back plus tard avec le même contrat : GET /qr-codes, PUT /qr-codes/{'{id}'}/limit, PUT /qr-codes/{'{id}'}/status</i></p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
salomontossou92@gmail.com
