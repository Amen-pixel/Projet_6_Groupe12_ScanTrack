export default function TopQr({ items }) {
  if (!items || items.length === 0) return <p className="hist-empty">Pas de données.</p>;
  const max = Math.max(...items.map((i) => i.count));
  return (
    <ol className="top-qr">
      {items.map((q) => (
        <li key={q.qr_id}>
          <span className="top-qr-name">{q.name}</span>
          <span className="top-qr-bar">
            <span style={{ width: `${(q.count / max) * 100}%` }} />
          </span>
          <strong>{q.count}</strong>
        </li>
      ))}
    </ol>
  );
}
