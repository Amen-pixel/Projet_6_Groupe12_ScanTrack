import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";

// Dessine le QR code à partir du lien court et permet de le télécharger
export default function QrPreview({ link }) {
  const box = useRef(null);
  const qr = useRef(null);

  useEffect(() => {
    qr.current = new QRCodeStyling({ width: 220, height: 220, margin: 8, data: link });
    box.current.innerHTML = "";
    qr.current.append(box.current);
  }, [link]);

  const download = () => qr.current.download({ name: "scantrack-qr", extension: "png" });

  return (
    <div className="create-preview">
      <div ref={box} />
      <button type="button" className="create-btn" onClick={download}>
        Télécharger en PNG
      </button>
    </div>
  );
}
