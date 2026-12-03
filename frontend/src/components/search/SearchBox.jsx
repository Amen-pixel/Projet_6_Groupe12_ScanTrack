import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import "./search.css";

const TYPES = { url: "Lien", text: "Texte", email: "E-mail", sms: "SMS", wifi: "WiFi", vcard: "Contact" };

// Minuscules et sans accents : « café » trouve « Cafe »
const plain = (s) =>
  String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function SearchBox() {
  const navigate = useNavigate();
  const input = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [list, setList] = useState([]);
  const [state, setState] = useState("idle"); // idle, loading ou error
  const [active, setActive] = useState(0);

  // Raccourci : la touche « / » place le curseur dans la recherche
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(tag)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // La liste est rechargée à chaque ouverture pour rester à jour
  const load = () => {
    setState("loading");
    api
      .get("/qr")
      .then(({ data }) => {
        setList(data);
        setState("idle");
      })
      .catch(() => setState("error"));
  };

  const q = plain(query.trim());
  const found = q
    ? list
        .filter((r) =>
          [r.name, r.short_code, TYPES[r.type], ["url", "text"].includes(r.type) ? r.content : ""].some((v) =>
            plain(v).includes(q)
          )
        )
        .sort((a, b) => Number(plain(b.name).startsWith(q)) - Number(plain(a.name).startsWith(q)))
    : list;
  const results = found.slice(0, q ? 6 : 5);

  const close = () => {
    setOpen(false);
    input.current?.blur();
  };
  const go = (path) => {
    setQuery("");
    close();
    navigate(path);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(`/qr/${results[active].id}`);
    } else if (e.key === "Escape") {
      close();
    }
  };

  return (
    <div className="sb">
      <input
        ref={input}
        type="search"
        value={query}
        placeholder="Rechercher un QR code…  ( / )"
        aria-label="Rechercher un QR code"
        autoComplete="off"
        onFocus={() => {
          setOpen(true);
          load();
        }}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
      />

      {open && (
        <div className="sb-panel" onMouseDown={(e) => e.preventDefault()}>
          {state === "error" && <p className="sb-empty">Recherche indisponible pour le moment.</p>}
          {state === "loading" && list.length === 0 && <p className="sb-empty">Chargement…</p>}

          {state !== "error" && !(state === "loading" && list.length === 0) && results.length === 0 && (
            <>
              <p className="sb-empty">
                {q ? `Aucun QR code ne correspond à « ${query} ».` : "Tu n'as pas encore de QR code."}
              </p>
              <button type="button" className="sb-foot" onClick={() => go("/qr/nouveau")}>
                Créer un QR code
              </button>
            </>
          )}

          {state !== "error" && results.length > 0 && (
            <>
              {!q && <p className="sb-title">Récents</p>}
              {results.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  className={`sb-item ${i === active ? "on" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(`/qr/${r.id}`)}
                >
                  <span>
                    <span className="sb-name">{r.name}</span>
                    <span className="sb-meta">
                      {TYPES[r.type] || r.type} · {r.scan_count} scan(s)
                    </span>
                  </span>
                  <span className={`badge ${r.is_active ? "badge-green" : "badge-gray"}`}>
                    {r.is_active ? "Actif" : "Désactivé"}
                  </span>
                </button>
              ))}
              <button type="button" className="sb-foot" onClick={() => go("/qr")}>
                Voir tous mes QR codes
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
