import api from "../../api/client"; // instance axios du groupe (src/api/client.js)
import { mockHistory, mockStats, MOCK_ZONES, MOCK_QRS } from "./mockData";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

// Retire les filtres vides pour ne pas polluer l'URL
function clean(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v != null)
  );
}

/**
 * CONTRAT À VALIDER AVEC FANGNIGBE (qr_id est optionnel : vide = tous les QR de l'utilisateur)
 * GET /scans?qr_id&from&to&country&city&page
 *  -> { data: [{ id, qr_id, scanned_at, ip_address, country, city, device }],
 *       meta: { current_page, last_page, total } }
 * GET /scans/stats?qr_id&from&to&country&city
 *  -> { total, by_day: [{ date, count }], by_zone: [{ country, count }],
 *       top_qr: [{ qr_id, name, count }] }
 * GET /scans/zones -> { countries: [], cities: [] }   (optionnel)
 * GET /qr  (route du binôme 3) -> [{ id, name }] ou { data: [{ id, name }] }
 */
export async function fetchHistory(filters, page = 1) {
  if (USE_MOCK) return mockHistory(filters, page);
  const { data } = await api.get("/scans", { params: clean({ ...filters, page }) });
  return data;
}

export async function fetchStats(filters) {
  if (USE_MOCK) return mockStats(filters);
  const { data } = await api.get("/scans/stats", { params: clean(filters) });
  return data;
}

export async function fetchZones() {
  if (USE_MOCK) return MOCK_ZONES;
  try {
    const { data } = await api.get("/scans/zones");
    return data;
  } catch {
    return { countries: [], cities: [] };
  }
}

// Liste des QR de l'utilisateur pour le menu de sélection
export async function fetchQrList() {
  if (USE_MOCK) return MOCK_QRS;
  try {
    const { data } = await api.get("/qr");
    const list = Array.isArray(data) ? data : data.data || [];
    return list.map((q) => ({ id: q.id, name: q.name || q.title || `QR #${q.id}` }));
  } catch {
    return [];
  }
}
