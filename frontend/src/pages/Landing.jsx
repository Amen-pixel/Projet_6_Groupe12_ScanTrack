import { Link } from "react-router-dom";
import { ThemeToggle } from "../theme";
import { FlipCard, Reveal, Tilt } from "../components/motion";
import StyledQr from "../components/qrstyle/StyledQr";
import InstallButton from "../components/InstallButton";
import { DEFAULT_DESIGN } from "../components/qrstyle/styleUtils";
import "./landing.css";

const DEMO_LINK = window.location.origin;
const D = (patch) => ({ ...DEFAULT_DESIGN, ...patch });

const HERO_DESIGN = D({
  fg: "#0B172A", gradient: true, gradient_color: "#F97316", dots: "rounded",
  corner_square: "extra-rounded", corner_dot: "dot", frame: "filled-bottom", frame_text: "SCAN ME", frame_color: "#0B172A",
});

const SHOWCASE = [
  { title: "Classique", text: "Sobre et lisible partout", design: D({ fg: "#0B172A", dots: "rounded", corner_square: "extra-rounded", corner_dot: "dot" }) },
  { title: "Océan", text: "Dégradé bleu et orange", design: D({ fg: "#0EA5E9", gradient: true, gradient_color: "#F97316", dots: "dots", corner_square: "dot", corner_dot: "dot", frame: "filled-bottom", frame_text: "SCAN ME", frame_color: "#0B172A" }) },
  { title: "Menthe", text: "Cadre contour, texte libre", design: D({ fg: "#047857", dots: "classy-rounded", corner_square: "extra-rounded", frame: "outline", frame_text: "NOTRE MENU", frame_color: "#10B981" }) },
  { title: "Solaire", text: "Cadre plein, couleurs chaudes", design: D({ fg: "#B45309", gradient: true, gradient_color: "#F59E0B", dots: "extra-rounded", corner_dot: "dot", frame: "filled-top", frame_text: "PROMO", frame_color: "#F59E0B" }) },
];

const FEATURES = [
  { icon: "refresh", color: ["#38BDF8", "#0EA5E9"], title: "QR codes dynamiques", text: "Changez la destination d’un lien ou d’un texte déjà imprimé, sans rien réimprimer. Le même code, toujours à jour." },
  { icon: "shield", color: ["#2563EB", "#38BDF8"], title: "Limite de scans", text: "Fixez un nombre maximum de scans, modifiable à tout moment, ou laissez-le illimité. Activez ou désactivez un QR code en un clic." },
  { icon: "chart", color: ["#06B6D4", "#0E7490"], title: "Statistiques en temps réel", text: "Scans par jour, QR codes les plus scannés, chiffres du mois : tout se lit d’un coup d’œil sur votre tableau de bord." },
  { icon: "pin", color: ["#10B981", "#047857"], title: "D’où viennent vos scans", text: "Chaque scan est un point sur la carte du tableau de bord : position GPS exacte quand le visiteur la partage, sinon pays et ville approximatifs par adresse IP — avec le nom du lieu résolu." },
  { icon: "clock", color: ["#F59E0B", "#B45309"], title: "Historique détaillé", text: "Date, heure, adresse IP, pays, ville, position GPS (si partagée) et appareil de chaque scan, filtrables par période et par zone." },
  { icon: "grid", color: ["#38BDF8", "#F97316"], title: "Sept types de QR codes", text: "Lien, texte, e-mail, SMS, WhatsApp, WiFi et carte de contact : un seul outil pour tous vos usages." },
];

const STEPS = [
  { title: "Créez et personnalisez", text: "Choisissez le type, saisissez votre contenu, puis habillez votre QR code : cadre, formes, couleurs, logo." },
  { title: "Partagez et imprimez", text: "Téléchargez-le en PNG ou en SVG et placez-le sur vos supports, vitrines ou documents." },
  { title: "Suivez et ajustez", text: "Consultez les scans et la carte de leurs positions, ajustez la limite et le design à tout moment — et changez la destination de vos liens sans réimprimer." },
];

const USES = [
  { color: "#38BDF8", title: "Restaurants et cafés", text: "Un QR code sur chaque table pour le menu. Changez la carte du jour sans réimprimer." },
  { color: "#F97316", title: "Commerces", text: "Promotions à durée limitée : fixez un nombre de scans et désactivez l’offre quand elle se termine." },
  { color: "#10B981", title: "Événements", text: "Programme et informations sur vos supports, et le WiFi des invités : un scan et ils sont connectés, sans mot de passe à taper." },
  { color: "#F59E0B", title: "Professionnels", text: "Une carte de contact que vos clients ajoutent à leur téléphone en un seul scan." },
];

const FAQ = [
  ["Puis-je changer l’adresse d’un QR code après l’avoir imprimé ?", "Oui, pour les liens et les textes : le QR code contient un lien court ScanTrack, vous modifiez la destination depuis votre compte et le code imprimé envoie vers la nouvelle adresse. Pour les autres types (e-mail, SMS, WhatsApp, WiFi, carte de contact), recréez un QR code avec les bonnes informations."],
  ["Un QR code fonctionne-t-il sans connexion Internet ?", "Pas pour le WiFi : ses paramètres sont dans le QR code, le téléphone se connecte directement au réseau. Pour tous les autres types, oui : le scan passe par la plateforme (comptage, limite, position), le téléphone du visiteur doit donc avoir accès à Internet."],
  ["Que voit le visiteur quand la limite est atteinte ?", "Une page lui indique que le QR code est désactivé ou que sa limite de scans est atteinte. (Les QR codes WiFi n'ont pas de limite : ils se connectent directement, sans passer par la plateforme.)"],
  ["La localisation des scans est-elle précise ?", "Avec l’accord du visiteur, ScanTrack enregistre la position GPS exacte de son téléphone (souvent à quelques mètres près), résolue en nom de lieu (rue, quartier, ville) et affichée dans l’historique et sur la carte. Sans cet accord, seule la ville approximative déduite de l’adresse IP est notée. Rien n’est jamais localisé à l’insu du visiteur : tout repose sur son consentement explicite."],
  ["Comment télécharger mon QR code ?", "En PNG ou en SVG, avec son cadre et son logo, à la création ou depuis la page de détail. Le SVG reste net à toutes les tailles d’impression."],
];

const PATHS = {
  refresh: "M4 12a8 8 0 0 1 13.66-5.66L20 8M20 4v4h-4M20 12a8 8 0 0 1-13.66 5.66L4 16M4 20v-4h4",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4",
  chart: "M4 20V10M10 20V4M16 20v-8M22 20H2",
  pin: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
};

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export default function Landing() {
  const loggedIn = !!localStorage.getItem("token");
  const start = loggedIn ? "/dashboard" : "/register";
  const startLabel = loggedIn ? "Ouvrir mon tableau de bord" : "Créer mon QR code";

  return (
    <div className="lp">
      <header className="lp-nav">
        <div className="lp-wrap">
          <Link to="/" className="lp-brand"><i />ScanTrack</Link>
          <nav className="lp-links">
            <a href="#fonctionnalites">Fonctionnalités</a>
            <a href="#personnalisation">Personnalisation</a>
            <a href="#comment">Comment ça marche</a>
            <a href="#usages">Usages</a>
            <a href="#faq">Questions</a>
          </nav>
          <div className="lp-actions">
            <ThemeToggle className="lp-btn lp-btn-ghost lp-btn-sm" />
            {loggedIn ? (
              <Link to="/dashboard" className="lp-btn lp-btn-primary lp-btn-sm">Mon tableau de bord</Link>
            ) : (
              <>
                <Link to="/login" className="lp-btn lp-btn-ghost lp-btn-sm lp-login-link">Se connecter</Link>
                <Link to="/register" className="lp-btn lp-btn-primary lp-btn-sm">Commencer</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-wrap">
          <div>
            <span className="lp-pill">Plateforme de QR codes dynamiques</span>
            <h1>
              Créez des QR codes qui <span className="lp-grad">travaillent pour vous</span>.
            </h1>
            <p className="lp-lead">
              Personnalisez-les, modifiez la destination de vos liens sans réimprimer, limitez les scans et suivez
              chaque scan en temps réel — avec sa position exacte quand le visiteur accepte de la partager.
            </p>
            <div className="lp-cta-row">
              <InstallButton variant="hero" />
              <Link to={start} className="lp-btn lp-btn-primary">{startLabel}</Link>
              <a href="#fonctionnalites" className="lp-btn lp-btn-ghost">Découvrir les fonctionnalités</a>
            </div>
            <ul className="lp-trust">
              <li>7 types de QR codes</li>
              <li>Statistiques en temps réel</li>
              <li>Export PNG et SVG</li>
            </ul>
          </div>

          <div className="lp-stage">
            <Tilt max={7}>
              <FlipCard
                label="Retourner la carte QR code"
                front={(
                  <div className="lp-qrcard">
                    <StyledQr link={DEMO_LINK} design={HERO_DESIGN} downloads={false} />
                  </div>
                )}
                back={(
                  <div className="lp-qrback">
                    <h3>Derrière ce QR code</h3>
                    <p>Limite : 500 scans</p>
                    <p>Cotonou, Bénin · à l’instant</p>
                    <p>Destination modifiable à tout moment, sans réimprimer.</p>
                    <p className="back-hint">Cliquez pour retourner la carte</p>
                  </div>
                )}
              />
            </Tilt>
            <span className="lp-chip a"><i className="lp-dot" />Limite : 500 scans</span>
            <span className="lp-chip b">Cotonou, Bénin · à l’instant</span>
            <span className="lp-chip c">Destination modifiée</span>
          </div>
        </div>
      </section>

      <section id="fonctionnalites" className="lp-section">
        <div className="lp-wrap">
          <div className="lp-head">
            <span className="lp-kicker">Fonctionnalités</span>
            <h2>Tout ce qu’il faut pour piloter vos QR codes</h2>
            <p>Un QR code n’est plus un simple dessin : c’est un lien que vous contrôlez et que vous mesurez.</p>
          </div>
          <div className="lp-grid3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 90}>
                <article className="lp-card">
                  <div className="lp-icon" style={{ background: `linear-gradient(135deg, ${f.color[0]}, ${f.color[1]})` }}>
                    <Icon name={f.icon} />
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="personnalisation" className="lp-dark">
        <div className="lp-wrap">
          <div className="lp-head">
            <span className="lp-kicker">Personnalisation</span>
            <h2>Un QR code à l’image de votre marque</h2>
            <p>Cadres, formes de points, marqueurs, dégradés, couleurs et logo : l’aperçu se met à jour en direct.</p>
          </div>
          <div className="lp-showcase">
            {SHOWCASE.map((s) => (
              <Tilt key={s.title} max={5}>
                <div className="lp-qrbox">
                  <StyledQr link={DEMO_LINK} design={s.design} downloads={false} />
                  <strong>{s.title}</strong>
                  <span>{s.text}</span>
                </div>
              </Tilt>
            ))}
          </div>
          <div className="lp-tags">
            {["Cadres avec texte", "6 formes de points", "Marqueurs personnalisés", "Dégradés", "Logo au centre", "Téléchargement PNG et SVG"].map((t) => (
              <span key={t} className="lp-tag">{t}</span>
            ))}
          </div>
        </div>
      </section>

      <section id="comment" className="lp-section">
        <div className="lp-wrap">
          <div className="lp-head">
            <span className="lp-kicker">Comment ça marche</span>
            <h2>Prêt en trois étapes</h2>
          </div>
          <div className="lp-steps">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 130}>
                <div className="lp-step">
                  <div className="lp-num">{i + 1}</div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="usages" className="lp-section lp-soft">
        <div className="lp-wrap">
          <div className="lp-head">
            <span className="lp-kicker">Usages</span>
            <h2>Pour tous ceux qui ont quelque chose à partager</h2>
          </div>
          <div className="lp-grid4">
            {USES.map((u, i) => (
              <Reveal key={u.title} delay={i * 90}>
                <article className="lp-use" style={{ borderTopColor: u.color }}>
                  <h3>{u.title}</h3>
                  <p>{u.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="lp-section">
        <div className="lp-wrap">
          <div className="lp-head">
            <span className="lp-kicker">Questions fréquentes</span>
            <h2>Vous vous demandez peut-être…</h2>
          </div>
          <div className="lp-faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-cta">
        <div className="lp-wrap">
          <h2>Prêt à créer votre premier QR code ?</h2>
          <p>Créez votre compte, personnalisez votre QR code et suivez vos premiers scans dès aujourd’hui.</p>
          <Link to={start} className="lp-btn lp-btn-white">{startLabel}</Link>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-wrap">
          <span>© 2026 ScanTrack. Tous droits réservés.</span>
          <nav>
            <a href="#fonctionnalites">Fonctionnalités</a>
            <Link to="/login">Se connecter</Link>
            <Link to="/register">Créer un compte</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
