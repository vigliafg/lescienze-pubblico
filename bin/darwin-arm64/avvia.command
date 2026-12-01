#!/bin/sh
# Avvia il server Le Scienze e apre il browser.
set -e
cd "$(dirname "$0")"
if [ ! -f data/library.db ]; then
  echo "Manca data/library.db: esegui prima ./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso" >&2
  exit 1
fi
if [ -f LESCIENZE_COMPLETO.iso ]; then
  exec ./lescienze --db data/library.db --covers copertine \
    --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port 4557 --open
fi
echo "ISO non trovata: avvio in modalità solo testo."
exec ./lescienze --db data/library.db --covers copertine \
  --host 0.0.0.0 --port 4557 --open
