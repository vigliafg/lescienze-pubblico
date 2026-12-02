#!/bin/sh
# Avvia il server Le Scienze e apre il browser (macOS).
# Se tls/server.crt e tls/server.key esistono attiva anche HTTPS.
set -e
cd "$(dirname "$0")"
if [ ! -f data/library.db ]; then
  echo "Manca data/library.db: esegui prima ./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso" >&2
  exit 1
fi

PORT="${PORT:-4557}"
TLS_PORT="${LESCIENZE_TLS_PORT:-4559}"
TLS_CERT="${LESCIENZE_TLS_CERT:-tls/server.crt}"
TLS_KEY="${LESCIENZE_TLS_KEY:-tls/server.key}"
if [ "$TLS_PORT" != "0" ]; then
  if [ -f "$TLS_CERT" ] && [ -f "$TLS_KEY" ]; then
    echo "HTTPS attivo su https://IP-DEL-SERVER:$TLS_PORT (HTTP resta su :$PORT)."
    set -- --tls-port "$TLS_PORT" --tls-cert "$TLS_CERT" --tls-key "$TLS_KEY" "$@"
  else
    echo "HTTPS non attivo: esegui ./genera-certificato.sh e riavvia."
    set -- --tls-port 0 "$@"
  fi
fi

if [ -f LESCIENZE_COMPLETO.iso ]; then
  exec ./lescienze --db data/library.db --covers copertine \
    --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port "$PORT" --open "$@"
fi
echo "ISO non trovata: avvio in modalità solo testo."
exec ./lescienze --db data/library.db --covers copertine \
  --host 0.0.0.0 --port "$PORT" --open "$@"
