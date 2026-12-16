import { Link } from 'react-router-dom'
import Badge from './Badge'
import ProgressBar from './ProgressBar'

const typeTone = { URL: 'blue', 'Wi-Fi': 'orange', vCard: 'green' }
const typeLabel = { url: 'URL', text: 'Texte', email: 'E-mail', sms: 'SMS', wifi: 'Wi-Fi', vcard: 'vCard', whatsapp: 'WhatsApp' }

export default function RecentQrTable({ qrs }) {
  return (
    <section className="card">
      <div className="card-head">
        <h2>Mes QR codes récents</h2>
        <Link to="/qr" className="card-link">Voir tous</Link>
      </div>

      <div className="table-wrap">
        <table className="qr-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Type</th>
              <th>Statut</th>
              <th>Scans</th>
              <th>Limite</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {qrs.map((qr) => (
              <tr key={qr.id ?? qr.name}>
                <td>
                  <strong>{qr.name}</strong>
                  <div className="muted small">{qr.sub}</div>
                </td>
                <td><Badge tone={typeTone[typeLabel[qr.type] ?? qr.type] ?? 'blue'}>{typeLabel[qr.type] ?? qr.type}</Badge></td>
                <td>
                  <Badge tone={qr.status === 'Actif' ? 'green' : 'gray'}>{qr.status}</Badge>
                </td>
                <td>{qr.scans}</td>
                <td>
                  {qr.limit ? (
                    <>
                      <span>{qr.limit.toLocaleString('fr-FR')}</span>
                      <ProgressBar value={qr.scans} max={qr.limit} />
                    </>
                  ) : (
                    'Illimité'
                  )}
                </td>
                <td><Link to={`/qr/${qr.id}`} className="btn-outline">Modifier</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}