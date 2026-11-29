export default function HistoryFilters({ filters, zones, qrs, onChange, onReset }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="hist-filters">
      <label>
        QR code
        <select value={filters.qr_id} onChange={set("qr_id")}>
          <option value="">Tous mes QR</option>
          {qrs.map((q) => (
            <option key={q.id} value={q.id}>{q.name}</option>
          ))}
        </select>
      </label>
      <label>
        Du
        <input type="date" value={filters.from} max={filters.to || undefined} onChange={set("from")} />
      </label>
      <label>
        Au
        <input type="date" value={filters.to} min={filters.from || undefined} onChange={set("to")} />
      </label>
      <label>
        Pays
        <select value={filters.country} onChange={set("country")}>
          <option value="">Tous</option>
          {zones.countries.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Ville
        <select value={filters.city} onChange={set("city")}>
          <option value="">Toutes</option>
          {zones.cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      <button type="button" onClick={onReset}>Réinitialiser</button>
    </div>
  );
}
