import { useEffect, useState } from 'react';

// Bouton « Installer ScanTrack » : visible uniquement quand le navigateur
// propose l'installation PWA (Chrome/Edge Android et ordinateurs).
// Sur iPhone/iPad (pas d'événement beforeinstallprompt), un texte guide
// vers « Partager → Sur l'écran d'accueil » quand la PWA n'est pas déjà ouverte.
// `variant="hero"` : grande version pour le héros de la page d'accueil.
export default function InstallButton({ variant = 'default' }) {
  const [deferred, setDeferred] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [iosHint, setIosHint] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setInstalled(true);
      return;
    }

    const onPrompt = (e) => {
      e.preventDefault();
      setDeferred(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    const ua = window.navigator.userAgent;
    const isIos = /iphone|ipad|ipod/i.test(ua) && !window.matchMedia('(display-mode: standalone)').matches;
    if (isIos) setIosHint(true);

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    setDeferred(null);
  }

  if (variant === 'hero') {
    return (
      <div className="install-wrap-hero">
        {deferred && (
          <button type="button" className="lp-btn lp-btn-primary install-btn-hero" onClick={install}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12" /><path d="m7 11 5 5 5-5" /><path d="M4 21h16" />
            </svg>
            Installer ScanTrack
          </button>
        )}
        {iosHint && !deferred && (
          <p className="install-ios-hint install-ios-hint-hero">
            Sur iPhone/iPad : touchez <strong>Partager</strong> puis{' '}
            <strong>« Sur l'écran d'accueil »</strong> pour installer ScanTrack.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="install-wrap">
      {deferred && (
        <button type="button" className="btn-outline install-btn" onClick={install}>
          Installer ScanTrack
        </button>
      )}
      {iosHint && !deferred && (
        <p className="install-ios-hint">
          Sur iPhone/iPad : touchez <strong>Partager</strong> puis{' '}
          <strong>« Sur l'écran d'accueil »</strong> pour installer ScanTrack.
        </p>
      )}
    </div>
  );
}
