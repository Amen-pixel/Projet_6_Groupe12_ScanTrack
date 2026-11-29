// Données factices pour développer sans attendre le back (VITE_USE_MOCK=true)
const cities = [
  { country: "Bénin", city: "Cotonou" },
  { country: "Bénin", city: "Abomey-Calavi" },
  { country: "Bénin", city: "Porto-Novo" },
  { country: "France", city: "Paris" },
  { country: "Togo", city: "Lomé" },
  { country: "Nigeria", city: "Lagos" },
];
const devices = ["iPhone", "Android", "Windows", "Mac"];

function pad(n) {
  return String(n).padStart(2, "0");
}

export const MOCK_SCANS = Array.from({ length: 80 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(i / 4));
  d.setHours(8 + (i % 12), (i * 7) % 60);
  const place = cities[i % cities.length];
  return {
    id: i + 1,
    qr_id: (i % 3) + 1,
    scanned_at: d.toISOString(),
    ip_address: `41.138.${(i * 3) % 255}.${(i * 11) % 255}`,
    country: place.country,
    city: place.city,
    device: devices[i % devices.length],
  };
});

export const MOCK_QRS = [
  { id: 1, name: "QR Site web" },
  { id: 2, name: "QR Menu restaurant" },
  { id: 3, name: "QR Contact vCard" },
];

function applyFilters(scans, { qr_id, from, to, country, city }) {
  return scans.filter((s) => {
    if (qr_id && String(s.qr_id) !== String(qr_id)) return false;
    const day = s.scanned_at.slice(0, 10);
    if (from && day < from) return false;
    if (to && day > to) return false;
    if (country && s.country !== country) return false;
    if (city && s.city !== city) return false;
    return true;
  });
}

export function mockHistory(filters, page = 1, perPage = 10) {
  const all = applyFilters(MOCK_SCANS, filters);
  const start = (page - 1) * perPage;
  return {
    data: all.slice(start, start + perPage),
    meta: { current_page: page, last_page: Math.max(1, Math.ceil(all.length / perPage)), total: all.length },
  };
}

export function mockStats(filters) {
  const all = applyFilters(MOCK_SCANS, filters);
  const byDay = {};
  const byZone = {};
  all.forEach((s) => {
    const day = s.scanned_at.slice(0, 10);
    byDay[day] = (byDay[day] || 0) + 1;
    byZone[s.country] = (byZone[s.country] || 0) + 1;
  });
  const byQr = {};
  all.forEach((s) => {
    byQr[s.qr_id] = (byQr[s.qr_id] || 0) + 1;
  });
  const top_qr = Object.entries(byQr)
    .map(([id, count]) => ({
      qr_id: Number(id),
      name: (MOCK_QRS.find((q) => String(q.id) === id) || {}).name || `QR #${id}`,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  return {
    total: all.length,
    top_qr,
    by_day: Object.entries(byDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count })),
    by_zone: Object.entries(byZone).map(([country, count]) => ({ country, count })),
  };
}

export const MOCK_ZONES = {
  countries: [...new Set(cities.map((c) => c.country))],
  cities: [...new Set(cities.map((c) => c.city))],
};

export { pad };
