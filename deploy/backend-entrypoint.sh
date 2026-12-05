#!/bin/sh
set -e
mkdir -p /data/media /data/static

# la clave secreta se genera una sola vez y se guarda en el volumen
if [ -z "$DJANGO_SECRET_KEY" ]; then
    [ -f /data/secret_key ] || python -c "import secrets; print(secrets.token_urlsafe(50))" > /data/secret_key
    export DJANGO_SECRET_KEY="$(cat /data/secret_key)"
fi

python manage.py migrate --noinput
python manage.py collectstatic --noinput >/dev/null
python manage.py sembrar_contenido

exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 2
