import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";

// Dessine le QR code à partir du lien court et permet de le télécharger (PNG ou SVG)
export default function QrPreview({ link, fg = "#000000", bg = "#FFFFFF" }) {
  const box = useRef(null);
  const qr = useRef(null);

  useEffect(() => {
    qr.current = new QRCodeStyling({
      width: 220,
      height: 220,
      margin: 8,
      data: link,
      dotsOptions: { color: fg },
      backgroundOptions: { color: bg },
    });
    box.current.innerHTML = "";
    qr.current.append(box.current);
  }, [link, fg, bg]);

  const download = (extension) => qr.current.download({ name: "scantrack-qr", extension });

  return (
    <div className="create-preview">
      <div ref={box} />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="create-btn" onClick={() => download("png")}>
          Télécharger en PNG
        </button>
        <button type="button" className="create-btn" onClick={() => download("svg")}>
          Télécharger en SVG
        </button>
      </div>
    </div>
  );
}
