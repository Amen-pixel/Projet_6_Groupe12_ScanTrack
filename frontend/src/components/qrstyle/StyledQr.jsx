import { useEffect, useState } from "react";
import { composeSvg, qrOptions, qrSvg, saveBlob, svgToPngBlob } from "./styleUtils";
import "./qrstyle.css";

// Affiche le QR code avec son design et permet de le télécharger (PNG ou SVG)
export default function StyledQr({ link, design, downloads = true }) {
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let cancelled = false;
    qrSvg(qrOptions(design, link))
      .then((raw) => {
        if (!cancelled) setSvg(composeSvg(raw, design));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [link, design]);

  const downloadPng = async () => saveBlob(await svgToPngBlob(svg), "scantrack-qr.png");
  const downloadSvg = () => saveBlob(new Blob([svg], { type: "image/svg+xml" }), "scantrack-qr.svg");

  return (
    <div className="sq">
      <div className="sq-box" dangerouslySetInnerHTML={{ __html: svg }} />
      {downloads && (
        <div className="sq-actions">
          <button type="button" className="create-btn" onClick={downloadPng} disabled={!svg}>
            Télécharger en PNG
          </button>
          <button type="button" className="create-btn" onClick={downloadSvg} disabled={!svg}>
            Télécharger en SVG
          </button>
        </div>
      )}
    </div>
  );
}
