/**
 * Base publique utilisée dans les liens courts /r/{code} des QR codes.
 * - VITE_SCAN_BASE_URL si elle est définie au build (domaine du backend) ;
 * - sinon l'origine du frontend (le proxy /r relaie ensuite vers le backend).
 */
export function scanBaseUrl() {
  const raw = (import.meta.env.VITE_SCAN_BASE_URL || '').trim().replace(/\/$/, '')
  if (raw) {
    return raw.startsWith('http') ? raw : `https://${raw}`
  }
  return window.location.origin
}
