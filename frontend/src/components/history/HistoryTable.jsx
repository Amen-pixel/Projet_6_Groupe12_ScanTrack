function formatDate(iso) {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryTable({ scans, page, lastPage, total, onPage }) {
  if (scans.length === 0) {
    return <p className="hist-empty">Aucun scan pour ces filtres.</p>;
  }

  return (
    <>
      <div className="hist-table-wrap">
        <table className="hist-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Adresse IP</th>
              <th>Pays</th>
              <th>Ville</th>
              <th>Position</th>
              <th>Appareil</th>
            </tr>
          </thead>
          <tbody>
            {scans.map((s) => (
              <tr key={s.id}>
                <td>{formatDate(s.scanned_at)}</td>
                <td>{s.ip_address}</td>
                <td>{s.country || "—"}</td>
                <td>{s.city || "—"}</td>
                <td>
                  {s.latitude != null && s.longitude != null ? (
                    <>
                      {s.place_name && (
                        <>
                          <strong>{s.place_name}</strong>
                          <br />
                        </>
                      )}
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${s.latitude}&mlon=${s.longitude}#map=18/${s.latitude}/${s.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Voir le lieu exact sur la carte"
                      >
                        {Number(s.latitude).toFixed(5)}, {Number(s.longitude).toFixed(5)}
                      </a>
                      <br />
                      {s.geo_source === "gps" ? (
                        <span className="badge badge-orange">
                          GPS{s.accuracy != null ? ` ±${s.accuracy} m` : ""}
                        </span>
                      ) : (
                        <span className="badge badge-blue">IP</span>
                      )}
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td>{s.device || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="hist-pagination">
        <button disabled={page <= 1} onClick={() => onPage(page - 1)}>← Précédent</button>
        <span>Page {page} / {lastPage} ({total} scans)</span>
        <button disabled={page >= lastPage} onClick={() => onPage(page + 1)}>Suivant →</button>
      </div>
    </>
  );
}
