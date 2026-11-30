import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchHistory, fetchZones, fetchQrList } from "../components/history/historyApi";
import HistoryFilters from "../components/history/HistoryFilters";
import HistoryTable from "../components/history/HistoryTable";
import "../components/history/history.css";

// Page « Historique » : tableau des scans + filtres (route /historique)
export default function History() {
  const [searchParams] = useSearchParams(); // /historique?qr=3 ouvre un QR précis
  const emptyFilters = { qr_id: "", from: "", to: "", country: "", city: "" };

  const [filters, setFilters] = useState({ ...emptyFilters, qr_id: searchParams.get("qr") || "" });
  const [page, setPage] = useState(1);
  const [zones, setZones] = useState({ countries: [], cities: [] });
  const [qrs, setQrs] = useState([]);
  const [history, setHistory] = useState({ data: [], meta: { current_page: 1, last_page: 1, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Charge une seule fois les listes pour les menus (pays, villes, QR)
  useEffect(() => {
    fetchZones().then(setZones);
    fetchQrList().then(setQrs);
  }, []);

  // Recharge l'historique à chaque changement de filtre ou de page
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchHistory(filters, page)
      .then((h) => !cancelled && setHistory(h))
      .catch(() => !cancelled && setError("Impossible de charger l'historique. Réessaie."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [filters, page]);

  const changeFilters = (next) => {
    setFilters(next);
    setPage(1); // un nouveau filtre revient à la page 1
  };

  return (
    <div className="hist-page">
      <h2>Historique des scans</h2>

      <HistoryFilters
        filters={filters}
        zones={zones}
        qrs={qrs}
        onChange={changeFilters}
        onReset={() => changeFilters(emptyFilters)}
      />

      {error && <p className="hist-error">{error}</p>}
      {loading && <p className="hist-loading">Chargement…</p>}

      {!loading && !error && (
        <HistoryTable
          scans={history.data}
          page={history.meta.current_page}
          lastPage={history.meta.last_page}
          total={history.meta.total}
          onPage={setPage}
        />
      )}
    </div>
  );
}
