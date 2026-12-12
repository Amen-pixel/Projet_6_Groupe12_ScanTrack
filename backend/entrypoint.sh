#!/bin/sh
set -e

cd /var/www/html

# Générer .env depuis l'environnement du conteneur (source unique :
# le serveur web intégré ne reçoit pas les variables du processus comme l'CLI).
if [ ! -f .env ]; then
    env | grep -E '^(APP_NAME|APP_ENV|APP_KEY|APP_DEBUG|APP_URL|LOG_CHANNEL|DB_CONNECTION|DB_URL|DATABASE_URL|DB_HOST|DB_PORT|DB_DATABASE|DB_USERNAME|DB_PASSWORD|DB_SSLMODE|SESSION_DRIVER|SESSION_LIFETIME|BROADCAST_CONNECTION|FILESYSTEM_DISK|QUEUE_CONNECTION|CACHE_STORE|FRONTEND_URL)=' > .env || cp .env.example .env
fi

# Normaliser une APP_KEY fournie par la plateforme (base64 sans préfixe Laravel).
if grep -q '^APP_KEY=[A-Za-z0-9+/]\{43,\}=$' .env && ! grep -q '^APP_KEY=base64:' .env; then
    sed -i 's/^APP_KEY=/APP_KEY=base64:/' .env
fi

# Garantir la présence de la ligne APP_KEY (key:generate la refuse sinon, Laravel ≥12)
if ! grep -q '^APP_KEY=' .env; then
    echo 'APP_KEY=' >> .env
fi

if ! grep -q '^APP_KEY=base64:' .env; then
    php artisan key:generate --force --no-interaction
fi

if [ -n "${DB_URL:-}" ] || [ -n "${DATABASE_URL:-}" ]; then
    echo "[scantrack] configuration de la base via URL détectée"
fi

# Migrations avec attente de la base (Neon en production, SQLite en local).
echo "[scantrack] migrations…"
attempt=1
until php artisan migrate --force --no-interaction; do
    if [ "$attempt" -ge 30 ]; then
        echo "[scantrack] base injoignable après 30 tentatives, abandon." >&2
        exit 1
    fi
    attempt=$((attempt + 1))
    sleep 2
done

exec "$@"
