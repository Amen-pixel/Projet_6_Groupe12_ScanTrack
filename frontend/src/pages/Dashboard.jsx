import { useEffect, useState } from 'react'
import api from '../api/client'
import StatCard from '../components/dashboard/StatCard'
import RecentQrTable from '../components/dashboard/RecentQrTable'
import TopQrList from '../components/dashboard/TopQrList'
import ScansChart from '../components/dashboard/ScansChart'
import GeoMap from '../components/dashboard/GeoMap'
import './Dashboard.css'

const periods = [7, 30, 90]
const TYPES = { url: 'URL', text: 'Texte', email: 'E-mail', sms: 'SMS', wifi: 'Wi-Fi', vcard: 'vCard', whatsapp: 'WhatsApp' }

const iso = (d) => d.toISOString().slice(0, 10)
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return iso(d)
}
const monthStart = () => {
  const d = new Date()
  d.setDate(1)
  return iso(d)
}
const shortDay = (s) =>
  new Date(`${s}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

// Transforme les réponses de l'API en données pour les composants
function build({ qrs, stats, month, mapPoints }, period) {
  const active = qrs.filter((q) => q.is_active).length
  return {
    cards: [
      { label: 'QR codes créés', value: String(qrs.length), change: '' },
      { label: 'QR actifs', value: String(active), change: `${qrs.length - active} désactivé(s)` },
      { label: `Scans (${period} jours)`, value: String(stats.total), change: '' },
      { label: 'Scans ce mois', value: String(month.total), change: '' },
    ],
    recent: qrs.slice(0, 5).map((q) => ({
      id: q.id,
      name: q.name,
      sub: ['url', 'text'].includes(q.type)
        ? q.content.length > 32 ? `${q.content.slice(0, 32)}…` : q.content
        : TYPES[q.type] || q.type,
      type: TYPES[q.type] || q.type,
      status: q.is_active ? 'Actif' : 'Désactivé',
      scans: q.scan_count,
      limit: q.max_scans,
    })),
    top: stats.top_qr.map((t) => ({ id: t.qr_id, name: t.name, scans: t.count })),
    byDay: stats.by_day.map((d) => ({ day: shortDay(d.date), scans: d.count })),
    points: (mapPoints || []).map((p) => ({
      lat: p.lat,
      lng: p.lng,
      accuracy: p.accuracy,
      geo_source: p.geo_source,
      place_name: p.place_name,
      country: p.country,
      city: p.city,
      device: p.device,
      scanned_at: p.scanned_at,
      qr_name: p.qr_name,
    })),
    countries: stats.by_zone.map((z) => ({
      name: z.country,
      percent: stats.total ? Math.round((z.count / stats.total) * 100) : 0,
      position: z.lat != null && z.lon != null ? [Number(z.lat), Number(z.lon)] : null,
    })),
  }
}

export default function Dashboard() {
  const [period, setPeriod] = useState(7)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setError('')
    Promise.all([
      api.get('/qr'),
      api.get('/scans/stats', { params: { from: daysAgo(period - 1) } }),
      api.get('/scans/stats', { params: { from: monthStart() } }),
      api.get('/scans/map-points').catch(() => ({ data: [] })),
    ])
      .then(([qr, stats, month, mapPoints]) => {
        if (!cancelled) setData({ qrs: qr.data, stats: stats.data, month: month.data, mapPoints: mapPoints.data })
      })
      .catch(() => {
        if (!cancelled) setError('Impossible de charger le tableau de bord. Réessaie.')
      })
    return () => {
      cancelled = true
    }
  }, [period])

  const v = data ? build(data, period) : null

  return (
    <div className="dashboard">
      <div className="dash-header">
        <div>
          <h1>Tableau de bord</h1>
          <p className="muted">Suivez et gérez vos QR codes</p>
        </div>
        <div className="period-switch">
          {periods.map((p) => (
            <button key={p} className={p === period ? 'active' : ''} onClick={() => setPeriod(p)}>
              {p} jours
            </button>
          ))}
        </div>
      </div>

      {error && <p className="muted">{error}</p>}
      {!v && !error && <p className="muted">Chargement…</p>}

      {v && (
        <>
          <div className="stat-grid">
            {v.cards.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>
          <div className="dash-row dash-row-even">
            <ScansChart data={v.byDay} />
            <GeoMap countries={v.countries} points={v.points} />
          </div>
          <div className="dash-row">
            <RecentQrTable qrs={v.recent} />
            <TopQrList qrs={v.top} />
          </div>
        </>
      )}
    </div>
  )
}
