<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>ScanTrack</title>
</head>
<body style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 3rem 1rem;">
  <p style="color: #6b7280; font-size: 14px;">ScanTrack</p>
  <p style="font-size: 20px; line-height: 1.6;">{!! nl2br(e($text)) !!}</p>
  @include('qr.geo-share')
</body>
</html>
