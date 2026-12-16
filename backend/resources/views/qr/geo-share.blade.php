{{-- Bouton facultatif : partager la position GPS exacte pour ce scan (sinon, ville approximative par IP) --}}
<div style="margin-top: 2rem;">
  <button id="geo-share-btn" type="button"
          style="padding: 10px 18px; background: #fff; color: #4f46e5; border: 2px solid #4f46e5; border-radius: 10px; font-size: 15px; cursor: pointer;">
    📍 Partager ma position (GPS précis)
  </button>
  <p style="color: #6b7280; font-size: 12px; margin-top: 6px;">Facultatif : sans ce partage, seule la ville approximative de votre connexion est notée.</p>
</div>
<script>
  (function () {
    var btn = document.getElementById('geo-share-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (!('geolocation' in navigator)) {
        btn.textContent = 'Localisation non disponible sur cet appareil';
        btn.disabled = true;
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Localisation…';
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          fetch('/r/{{ $code }}/geo', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]').content,
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              scan_id: {{ $scanId }},
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: Math.round(pos.coords.accuracy)
            })
          })
            .then(function (r) {
              if (!r.ok) throw new Error('erreur');
              btn.textContent = 'Position enregistrée ✓';
            })
            .catch(function () { btn.textContent = 'Position non partagée'; });
        },
        function () { btn.textContent = 'Position refusée — ville approximative conservée'; },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    });
  })();
</script>
