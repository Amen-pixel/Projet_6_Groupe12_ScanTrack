import { useEffect, useState } from "react";
import { fetchStats, fetchZones, fetchQrList } from "../components/history/historyApi";
import HistoryFilters from "../components/history/HistoryFilters";
import ScansChart from "../components/history/ScansChart";
import TopQr from "../components/history/TopQr";
import CityList from "../components/history/CityList";
import "../components/history/history.css";

// Page « Statistiques » : graphiques + top des QR (route /statistiques)
export default function Stats() {
  const emptyFilters = { qr_id: "", from: "", to: "", country: "", city: "" };
  const [filters, setFilters] = useState(emptyFilters);
  const [zones, setZones] = useState({ countries: [], cities: [] });
  const [qrs, setQrs] = useState([]);
  const [stats, setStats] = useState({ total: 0, by_day: [], by_zone: [], by_city: [], top_qr: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchZones().then(setZones);
    fetchQrList().then(setQrs);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchStats(filters)
      .then((s) => !cancelled && setStats(s))
      .catch(() => !cancelled && setError("Impossible de charger les statistiques. Réessaie."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [filters]);

  return (
    <div className="hist-page">
      <h2>Statistiques des scans</h2>

      <HistoryFilters
        filters={filters}
        zones={zones}
        qrs={qrs}
        onChange={setFilters}
        onReset={() => setFilters(emptyFilters)}
      />

      {error && <p className="hist-error">{error}</p>}
      {loading && <p className="hist-loading">Chargement…</p>}

      {!loading && !error && (
        <>
          <p className="stats-total">
            Total de scans : <strong>{stats.total ?? 0}</strong>
          </p>
          <ScansChart byDay={stats.by_day} byZone={stats.by_zone} />
          <div className="hist-charts">
            <div className="hist-chart">
              <h3>Top des QR les plus scannés</h3>
              <TopQr items={stats.top_qr} />
            </div>
            <div className="hist-chart">
              <h3>Scans par ville</h3>
              <CityList items={stats.by_city} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
