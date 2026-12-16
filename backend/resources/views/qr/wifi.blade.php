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
  <h1>Réseau WiFi</h1>
  <p>Nom du réseau<br><strong style="font-size: 24px;">{{ $ssid }}</strong></p>
  @if ($security === 'nopass' || $password === '')
    <p>Ce réseau n'a pas de mot de passe.</p>
  @else
    <p>Mot de passe<br><strong style="font-size: 24px;">{{ $password }}</strong></p>
    <button onclick="navigator.clipboard.writeText({{ \Illuminate\Support\Js::from($password) }}); this.textContent = 'Copié'"
            style="padding: 12px 20px; background: #4f46e5; color: #fff; border: 0; border-radius: 10px; font-size: 16px;">
      Copier le mot de passe
    </button>
  @endif
  @include('qr.geo-share')
</body>
</html>
