@echo off
setlocal
cd /d "%~dp0"
title Le Scienze
if not exist data\library.db (
  echo Manca data\library.db.
  echo Esegui prima: prepara-archivio.exe LESCIENZE1.iso LESCIENZE2.iso
  pause
  exit /b 1
)
if exist LESCIENZE_COMPLETO.iso (
  lescienze.exe --db data\library.db --covers copertine --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port 4557 --open
) else (
  echo ISO non trovata: avvio in modalita solo testo.
  lescienze.exe --db data\library.db --covers copertine --host 0.0.0.0 --port 4557 --open
)
pause
endlocal
