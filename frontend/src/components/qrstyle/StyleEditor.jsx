import { useEffect, useRef, useState } from "react";
import QRCodeStyling from "qr-code-styling";
import { CORNER_DOTS, CORNER_SQUARES, DOTS, FRAMES, composeSvg, contrast, lum, readLogo } from "./styleUtils";
import "./qrstyle.css";

const PLACEHOLDER =
  '<svg><rect width="300" height="300" fill="#FFFFFF"/><g fill="#94A3B8"><rect x="24" y="24" width="72" height="72"/><rect x="204" y="24" width="72" height="72"/><rect x="24" y="204" width="72" height="72"/><rect x="124" y="124" width="52" height="52"/></g></svg>';

// Petit QR code d'exemple pour chaque option
function MiniQr({ opts }) {
  const box = useRef(null);
  const key = JSON.stringify(opts);
  useEffect(() => {
    const qr = new QRCodeStyling({ type: "svg", width: 64, height: 64, margin: 2, data: "ScanTrack", ...opts });
    box.current.innerHTML = "";
    qr.append(box.current);
  }, [key]);
  return <div ref={box} />;
}

function Tile({ active, label, onClick, children }) {
  return (
    <button type="button" className={`se-tile ${active ? "on" : ""}`} onClick={onClick} aria-pressed={active}>
      {children}
      <span>{label}</span>
    </button>
  );
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}

export default function StyleEditor({ design: d, onChange }) {
  const [logoError, setLogoError] = useState("");
  const set = (patch) => onChange({ ...d, ...patch });
  const corner = d.corner_color || d.fg;
  const base = {
    dotsOptions: { type: d.dots, color: d.fg },
    cornersSquareOptions: { type: d.corner_square, color: corner },
    cornersDotOptions: { type: d.corner_dot, color: corner },
    backgroundOptions: { color: "#FFFFFF" },
  };
  const lowContrast = contrast(d.fg, d.bg) < 3 || lum(d.fg) > lum(d.bg);

  const [dragOver, setDragOver] = useState(false);

  const handleLogoFile = async (file) => {
    if (!file) return;
    setLogoError("");
    try {
      set({ logo: await readLogo(file) });
    } catch {
      setLogoError("Image illisible. Essaie un fichier PNG, JPG ou SVG.");
    }
  };

  const pickLogo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    await handleLogoFile(file);
  };

  return (
    <div className="se">
      <section>
        <h4>Cadre</h4>
        <div className="se-grid">
          {FRAMES.map(([id, label]) => (
            <Tile key={id} label={label} active={d.frame === id} onClick={() => set({ frame: id })}>
              {id === "none" ? (
                <div className="se-frame se-empty" />
              ) : (
                <div className="se-frame" dangerouslySetInnerHTML={{ __html: composeSvg(PLACEHOLDER, { ...d, frame: id }) }} />
              )}
            </Tile>
          ))}
        </div>
        {d.frame !== "none" && (
          <div className="se-row" style={{ marginTop: 12 }}>
            <label>
              Texte du cadre
              <input maxLength={24} value={d.frame_text} onChange={(e) => set({ frame_text: e.target.value })} />
            </label>
            <label>
              Couleur du cadre
              <input type="color" value={d.frame_color} onChange={(e) => set({ frame_color: e.target.value })} />
            </label>
          </div>
        )}
      </section>

      <section>
        <h4>Forme des points</h4>
        <div className="se-grid">
          {DOTS.map(([id, label]) => (
            <Tile key={id} label={label} active={d.dots === id} onClick={() => set({ dots: id })}>
              <MiniQr opts={{ ...base, dotsOptions: { type: id, color: d.fg } }} />
            </Tile>
          ))}
        </div>
      </section>

      <section>
        <h4>Marqueurs (les 3 grands carrés)</h4>
        <div className="se-grid">
          {CORNER_SQUARES.map(([id, label]) => (
            <Tile key={id} label={`Cadre ${label.toLowerCase()}`} active={d.corner_square === id} onClick={() => set({ corner_square: id })}>
              <MiniQr opts={{ ...base, cornersSquareOptions: { type: id, color: corner } }} />
            </Tile>
          ))}
          {CORNER_DOTS.map(([id, label]) => (
            <Tile key={id} label={`Centre ${label.toLowerCase()}`} active={d.corner_dot === id} onClick={() => set({ corner_dot: id })}>
              <MiniQr opts={{ ...base, cornersDotOptions: { type: id, color: corner } }} />
            </Tile>
          ))}
        </div>
        <div className="se-row" style={{ marginTop: 12 }}>
          <label>
            Couleur des marqueurs
            <input type="color" value={corner} onChange={(e) => set({ corner_color: e.target.value })} />
          </label>
          {d.corner_color && (
            <button type="button" className="btn-outline" onClick={() => set({ corner_color: "" })}>
              Même couleur que le code
            </button>
          )}
        </div>
      </section>

      <section>
        <h4>Couleurs</h4>
        <div className="se-row">
          <label>
            Couleur du code
            <input type="color" value={d.fg} onChange={(e) => set({ fg: e.target.value })} />
          </label>
          <label>
            Couleur du fond
            <input type="color" value={d.bg} onChange={(e) => set({ bg: e.target.value })} />
          </label>
          <label className="se-check">
            <input type="checkbox" checked={d.gradient} onChange={(e) => set({ gradient: e.target.checked })} />
            Dégradé
          </label>
          {d.gradient && (
            <label>
              Deuxième couleur
              <input type="color" value={d.gradient_color} onChange={(e) => set({ gradient_color: e.target.value })} />
            </label>
          )}
        </div>
        {lowContrast && (
          <p className="se-warn" style={{ marginTop: 12 }}>
            Attention : le QR risque de ne pas se scanner. Mets une couleur foncée sur un fond clair.
          </p>
        )}
      </section>

      <section>
        <h4>Logo au centre</h4>
        <div className="se-logo">
          {d.logo && <img src={d.logo} alt="Logo choisi" className="se-logo-preview" />}
          <label
            className={`se-dropzone ${dragOver ? "drag-over" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); void handleLogoFile(e.dataTransfer.files?.[0]); }}
          >
            <input type="file" accept="image/*" className="se-file-input" onChange={pickLogo} />
            <span className="se-dropzone-icon"><UploadIcon /></span>
            <span className="se-dropzone-text">
              <strong>{d.logo ? "Changer le logo" : "Ajouter un logo au centre"}</strong>
              <small>Glissez une image ici ou cliquez — PNG, JPG ou SVG</small>
            </span>
          </label>
          {d.logo && (
            <button type="button" className="btn-outline" onClick={() => set({ logo: "" })}>
              Retirer le logo
            </button>
          )}
        </div>
        {logoError && <p className="se-error">{logoError}</p>}
        <p className="create-hint">L'image est réduite automatiquement. Un logo simple se lit mieux au scan.</p>
      </section>
    </div>
  );
}
