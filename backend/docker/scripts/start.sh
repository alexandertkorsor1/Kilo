#!/bin/sh

set -eu

cd /var/www/html

if [ -z "${APP_KEY:-}" ]; then
    echo "ERROR: APP_KEY is not configured."
    exit 1
fi

mkdir -p \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache

chown -R www-data:www-data storage bootstrap/cache

echo "Preparing Laravel production configuration..."

php artisan config:cache
php artisan view:cache

chown -R www-data:www-data storage bootstrap/cache

echo "Starting Nginx and PHP-FPM..."

exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
