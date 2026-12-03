<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ScanTrack</title>
</head>
<body style="font-family: system-ui, sans-serif; text-align: center; padding: 3rem 1rem;">
  <p style="color: #6b7280; font-size: 14px;">ScanTrack</p>
  <h1>{{ $title }}</h1>
  <p><a href="{{ $link }}" style="display: inline-block; padding: 14px 24px; background: #4f46e5; color: #fff; border-radius: 10px; text-decoration: none; font-size: 18px;">{{ $label }}</a></p>
  <p style="color: #6b7280; font-size: 13px;">Si rien ne s'ouvre tout seul, appuie sur le bouton.</p>
  <script>window.location.href = {{ \Illuminate\Support\Js::from($link) }};</script>
</body>
</html>
