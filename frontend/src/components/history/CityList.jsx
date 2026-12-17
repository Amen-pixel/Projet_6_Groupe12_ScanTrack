export default function CityList({ items }) {
  if (!items || items.length === 0) {
    return <p className="hist-empty">Aucun scan localisé dans une ville pour le moment.</p>;
  }
  const max = Math.max(...items.map((i) => i.count));
  return (
    <ol className="top-qr">
      {items.map((c, idx) => (
        <li key={`${c.city}-${c.country}-${idx}`}>
          <span className="top-qr-name">
            {c.city}
            {c.country && (
              <span style={{ color: "var(--muted)", fontSize: 12 }}> · {c.country}</span>
            )}
          </span>
          <span className="top-qr-bar">
            <span style={{ width: `${(c.count / max) * 100}%` }} />
          </span>
          <strong>{c.count}</strong>
        </li>
      ))}
    </ol>
  );
}
