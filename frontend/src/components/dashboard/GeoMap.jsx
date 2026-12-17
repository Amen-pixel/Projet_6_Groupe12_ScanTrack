import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, LayersControl, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

// Centre/zoome la carte sur l'ensemble des points de scan
function FitToPoints({ points }) {
  const map = useMap()
  useEffect(() => {
    if (!points || points.length === 0) return
    const bounds = points.map((p) => [p.lat, p.lng])
    if (bounds.length === 1) map.setView(bounds[0], 12)
    else map.fitBounds(bounds, { padding: [30, 30] })
  }, [points, map])
  return null
}

// Prévient le parent quand le fond Satellite est sélectionné
// (l'événement baselayerchange est émis par la carte, pas par le contrôle)
function BaseLayerWatcher({ onChange }) {
  useMapEvents({
    baselayerchange: (e) => onChange(e.name === 'Satellite'),
  })
  return null
}

function fmtDate(iso) {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function GeoMap({ countries = [], points = [] }) {
  const [satellite, setSatellite] = useState(false)

  return (
    <section className="card">
      <div className="card-head">
        <h2>Répartition géographique</h2>
      </div>

      <div className="geo">
        <div className="map-box">
          <MapContainer
            center={[15, 0]}
            zoom={2}
            maxZoom={18}
            scrollWheelZoom={false}
            style={{ height: '100%', width: '100%' }}
          >
            <BaseLayerWatcher onChange={setSatellite} />
            <LayersControl position="topright">
              <LayersControl.BaseLayer name="Plan" checked>
                <TileLayer
                  attribution="&copy; OpenStreetMap contributors"
                  url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                  zIndex={1}
                />
              </LayersControl.BaseLayer>
              <LayersControl.BaseLayer name="Satellite">
                <TileLayer
                  attribution="Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics"
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  zIndex={1}
                  maxNativeZoom={18}
                />
              </LayersControl.BaseLayer>
            </LayersControl>

            {/* Routes + noms de rues, et lieux (villes/pays), par-dessus l'imagerie satellite */}
            {satellite && (
              <>
                <TileLayer
                  attribution="&copy; Esri contributors"
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}"
                  zIndex={10}
                  maxNativeZoom={18}
                />
                <TileLayer
                  attribution="&copy; Esri contributors"
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                  zIndex={11}
                  maxNativeZoom={18}
                />
              </>
            )}

            <FitToPoints points={points} />
            {points.map((p, i) => {
              const gps = p.geo_source === 'gps'
              return (
                <CircleMarker
                  key={i}
                  center={[p.lat, p.lng]}
                  radius={gps ? 7 : 9}
                  pathOptions={{
                    color: gps ? '#F97316' : '#38BDF8',
                    fillColor: gps ? '#F97316' : '#38BDF8',
                    fillOpacity: gps ? 0.9 : 0.55,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <strong>{p.qr_name || 'QR code'}</strong>
                    <br />
                    {fmtDate(p.scanned_at)}
                    <br />
                    {p.place_name ? (
                      <>
                        {p.place_name}
                        <br />
                      </>
                    ) : null}
                    {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
                    <br />
                    {p.city || p.country || 'Position inconnue'}
                    <br />
                    {gps
                      ? `GPS précis${p.accuracy != null ? ` (±${p.accuracy} m)` : ''}`
                      : 'Ville approximative (IP)'}
                    <br />
                    {p.device === 'mobile' ? 'Mobile' : 'Ordinateur'}
                  </Popup>
                </CircleMarker>
              )
            })}
          </MapContainer>
        </div>

        <ul className="geo-list">
          {countries.map((c) => (
            <li key={c.name}>
              <span>{c.name}</span>
              <strong>{c.percent} %</strong>
            </li>
          ))}
        </ul>
      </div>

      <p className="geo-legend">
        <span className="dot dot-gps" /> GPS précis (orange)
        <span className="dot dot-ip" /> Ville approximative / IP (bleu)
      </p>
    </section>
  )
}
