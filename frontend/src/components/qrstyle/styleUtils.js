import QRCodeStyling from "qr-code-styling";

export const DEFAULT_DESIGN = {
  fg: "#000000",
  bg: "#FFFFFF",
  dots: "square",
  corner_square: "square",
  corner_dot: "square",
  corner_color: "",
  gradient: false,
  gradient_color: "#F97316",
  frame: "none",
  frame_text: "SCAN ME",
  frame_color: "#0B172A",
  logo: "",
};

export const DOTS = [
  ["square", "Carrés"], ["rounded", "Arrondis"], ["dots", "Points"],
  ["classy", "Élégant"], ["classy-rounded", "Élégant arrondi"], ["extra-rounded", "Très arrondis"],
];
export const CORNER_SQUARES = [["square", "Carré"], ["dot", "Rond"], ["extra-rounded", "Arrondi"]];
export const CORNER_DOTS = [["square", "Carré"], ["dot", "Rond"]];
export const FRAMES = [
  ["none", "Aucun"], ["filled-bottom", "Plein, texte en bas"], ["filled-top", "Plein, texte en haut"],
  ["outline", "Contour"], ["text", "Texte seul"],
];

// Luminosité et contraste : un QR trop pâle ne se scanne pas
export const lum = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Design <-> données de l'API
export const designFromQr = (qr) => ({
  ...DEFAULT_DESIGN,
  fg: qr.foreground_color || DEFAULT_DESIGN.fg,
  bg: qr.background_color || DEFAULT_DESIGN.bg,
  ...Object.fromEntries(Object.entries(qr.style || {}).filter(([, v]) => v !== null)),
  logo: qr.logo_data || "",
});

export const designToPayload = (d) => ({
  foreground_color: d.fg,
  background_color: d.bg,
  style: {
    dots: d.dots,
    corner_square: d.corner_square,
    corner_dot: d.corner_dot,
    corner_color: d.corner_color || null,
    gradient: d.gradient,
    gradient_color: d.gradient_color,
    frame: d.frame,
    frame_text: d.frame_text,
    frame_color: d.frame_color,
  },
  logo: d.logo || null,
});

// Options de la librairie qr-code-styling
export function qrOptions(d, link, size = 300) {
  const dots = d.gradient
    ? {
        type: d.dots,
        gradient: {
          type: "linear",
          rotation: Math.PI / 4,
          colorStops: [{ offset: 0, color: d.fg }, { offset: 1, color: d.gradient_color }],
        },
      }
    : { type: d.dots, color: d.fg };
  const corner = d.corner_color || d.fg;
  return {
    type: "svg",
    width: size,
    height: size,
    margin: 12,
    data: link,
    qrOptions: { errorCorrectionLevel: d.logo ? "H" : "M" },
    dotsOptions: dots,
    cornersSquareOptions: { type: d.corner_square, color: corner },
    cornersDotOptions: { type: d.corner_dot, color: corner },
    backgroundOptions: { color: d.bg },
    ...(d.logo ? { image: d.logo, imageOptions: { margin: 6, imageSize: 0.3, hideBackgroundDots: true } } : {}),
  };
}

// Le QR code sous forme de texte SVG
export async function qrSvg(options) {
  const blob = await new QRCodeStyling(options).getRawData("svg");
  return blob.text();
}

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Entoure le QR code d'un cadre avec un texte (tout en SVG, pour pouvoir le télécharger)
let svgCount = 0;

// Donne des identifiants uniques à un SVG, pour que plusieurs QR codes cohabitent sur une page
function uniqueIds(svg, prefix) {
  let out = svg;
  [...svg.matchAll(/\sid="([^"]+)"/g)].forEach(([, id]) => {
    out = out
      .split(`id="${id}"`).join(`id="${prefix}${id}"`)
      .split(`url(#${id})`).join(`url(#${prefix}${id})`)
      .split(`url('#${id}')`).join(`url('#${prefix}${id}')`)
      .split(`url("#${id}")`).join(`url("#${prefix}${id}")`)
      .split(`href="#${id}"`).join(`href="#${prefix}${id}"`);
  });
  return out;
}

export function composeSvg(qr, d, S = 300) {
  const uid = `q${++svgCount}-`;
  const inner = uniqueIds(qr.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, ""), uid);
  const ns = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';
  if (d.frame === "none") {
    return `<svg ${ns} viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${inner}</svg>`;
  }

  const P = 28, L = 66, R = 26;
  const text = esc(d.frame_text || "");
  const size = text.length > 12 ? 20 : text.length > 8 ? 24 : 28;
  const font = `font-family="Inter, Arial, sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" letter-spacing="2"`;
  const tc = contrast(d.frame_color, "#FFFFFF") >= contrast(d.frame_color, "#0B172A") ? "#FFFFFF" : "#0B172A";
  const label = (x, y, fill) => `<text x="${x}" y="${y}" fill="${fill}" ${font}>${text}</text>`;
  const plate = (x, y) =>
    `<clipPath id="${uid}clip"><rect x="${x}" y="${y}" width="${S}" height="${S}" rx="16"/></clipPath>` +
    `<g clip-path="url(#${uid}clip)"><g transform="translate(${x} ${y})">${inner}</g></g>`;

  const W = S + 2 * P;
  const H = S + 2 * P + L;
  let w = W, h = H, body;

  if (d.frame === "filled-bottom") {
    body = `<rect width="${W}" height="${H}" rx="${R}" fill="${d.frame_color}"/>${plate(P, P)}${label(W / 2, P + S + (P + L) / 2 + 10, tc)}`;
  } else if (d.frame === "filled-top") {
    body = `<rect width="${W}" height="${H}" rx="${R}" fill="${d.frame_color}"/>${label(W / 2, (P + L) / 2 + 10, tc)}${plate(P, P + L)}`;
  } else if (d.frame === "outline") {
    body =
      `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="${R}" fill="#FFFFFF" stroke="${d.frame_color}" stroke-width="6"/>` +
      `${plate(P, P)}<rect x="${P}" y="${P + S + 14}" width="${S}" height="${L}" rx="14" fill="${d.frame_color}"/>` +
      label(W / 2, P + S + 14 + L / 2 + 10, tc);
  } else {
    w = S;
    h = S + L;
    body = `<rect width="${w}" height="${h}" fill="${d.bg}"/><g>${inner}</g>${label(S / 2, S + L / 2 + 10, d.frame_color)}`;
  }
  return `<svg ${ns} viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
}

// SVG -> PNG (3 fois plus grand pour rester net à l'impression)
export async function svgToPngBlob(svg, scale = 3) {
  const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = url;
  });
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export function saveBlob(blob, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Lit une image choisie par l'utilisateur et la réduit (256 px max) pour rester légère
export function readLogo(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, 256 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/png"));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
