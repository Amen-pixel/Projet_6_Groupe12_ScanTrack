import { useEffect } from 'react';

// Enregistre le service worker (production uniquement : en développement,
// le service worker gênerait le rechargement à chaud de Vite).
// En production Vite, le build est servi par `vite preview`.
export default function PwaRegister() {
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Échec silencieux : l'application reste utilisable sans mode hors ligne.
    });
  }, []);

  return null;
}
