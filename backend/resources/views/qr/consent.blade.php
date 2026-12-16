<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>ScanTrack</title>
</head>
<body style="font-family: system-ui, sans-serif; text-align: center; padding: 3rem 1rem;">
  <p style="color: #6b7280; font-size: 14px;">ScanTrack</p>
  <h1>{{ $whatsapp ? 'Discuter sur WhatsApp' : 'Ouvrir le lien' }}</h1>
  <p style="max-width: 480px; margin: 0 auto 1.5rem; line-height: 1.6;">
    Pour situer ce scan sur une carte, vous pouvez partager la position exacte de votre téléphone (GPS).
    C'est facultatif : sans votre accord, seule la ville approximative de votre connexion sera notée.
  </p>
  <p>
    <button id="btn-share" type="button"
            style="display: inline-block; padding: 14px 24px; background: #4f46e5; color: #fff; border: 0; border-radius: 10px; font-size: 18px; cursor: pointer;">
      📍 Partager ma position
    </button>
  </p>
  <p>
    <a id="btn-skip" href="/r/{{ $code }}/confirm"
       style="display: inline-block; padding: 12px 20px; background: #fff; color: #4f46e5; border: 2px solid #4f46e5; border-radius: 10px; text-decoration: none; font-size: 16px;">
      Continuer sans partager
    </a>
  </p>
  <p id="geo-msg" style="color: #6b7280; font-size: 13px;"></p>
  <noscript>
    <p style="color: #6b7280; font-size: 13px;">JavaScript est désactivé : touchez « Continuer sans partager » pour ouvrir le lien.</p>
  </noscript>
  <script>
    (function () {
      var code = {{ \Illuminate\Support\Js::from($code) }};
      var token = document.querySelector('meta[name="csrf-token"]').content;
      var msg = document.getElementById('geo-msg');
      var busy = false;

      function confirm(coords) {
        if (busy) return;
        busy = true;
        msg.textContent = 'Ouverture…';
        fetch('/r/' + code + '/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token, 'Accept': 'application/json' },
          body: JSON.stringify(coords || {})
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok || !res.data.redirect) throw new Error(res.data.message || 'Erreur');
            window.location.href = res.data.redirect;
          })
          .catch(function (e) {
            busy = false;
            msg.textContent = "Impossible d'ouvrir le lien (" + (e.message || 'erreur') + "). Réessayez, ou touchez « Continuer sans partager ».";
          });
      }

      document.getElementById('btn-share').addEventListener('click', function () {
        if (!('geolocation' in navigator)) { confirm(null); return; }
        msg.textContent = 'Localisation en cours…';
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            confirm({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: Math.round(pos.coords.accuracy)
            });
          },
          function () { confirm(null); },
          { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
        );
      });

      document.getElementById('btn-skip').addEventListener('click', function (e) {
        e.preventDefault();
        confirm(null);
      });
    })();
  </script>
</body>
</html>
