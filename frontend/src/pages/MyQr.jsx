import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import QrCard from "../components/myqr/QrCard";
import "../components/myqr/myqr.css";

export default function MyQr() {
  const [qrs, setQrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/qr")
      .then(({ data }) => setQrs(data))
      .catch((e) =>
        setError(
          e.response?.status === 401
            ? "Tu dois être connecté pour voir tes QR codes."
            : "Impossible de charger tes QR codes. Réessaie."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  // Remplace un QR par sa version mise à jour renvoyée par l'API
  const replace = (updated) => setQrs((list) => list.map((q) => (q.id === updated.id ? updated : q)));

  return (
    <div className="myqr-page">
      <h2>Mes QR codes</h2>
      <p className="myqr-intro">Gère tes QR codes : limite de scans, activation, historique.</p>

      {loading && <p>Chargement…</p>}
      {error && <p className="myqr-error">{error}</p>}
      {!loading && !error && qrs.length === 0 && (
        <p className="myqr-empty">
          Aucun QR code pour l'instant. <Link to="/qr/nouveau">Créer mon premier QR code</Link>
        </p>
      )}
      {qrs.map((qr) => (
        <QrCard key={qr.id} qr={qr} onUpdate={replace} />
      ))}
    </div>
  );
}
