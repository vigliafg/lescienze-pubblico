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

rem HTTPS: si attiva da solo se tls\server.crt e tls\server.key esistono.
if "%LESCIENZE_TLS_PORT%"=="" (set "TLS_PORT=4559") else (set "TLS_PORT=%LESCIENZE_TLS_PORT%")
if "%LESCIENZE_TLS_CERT%"=="" (set "TLS_CERT=tls\server.crt") else (set "TLS_CERT=%LESCIENZE_TLS_CERT%")
if "%LESCIENZE_TLS_KEY%"=="" (set "TLS_KEY=tls\server.key") else (set "TLS_KEY=%LESCIENZE_TLS_KEY%")
set "TLS_ARGS="
set "TLS_ON="
if "%TLS_PORT%"=="0" (
  rem HTTPS disattivato.
) else if not exist "%TLS_CERT%" (
  set "TLS_ARGS=--tls-port 0"
) else if not exist "%TLS_KEY%" (
  set "TLS_ARGS=--tls-port 0"
) else (
  set "TLS_ARGS=--tls-port %TLS_PORT% --tls-cert="%TLS_CERT%" --tls-key="%TLS_KEY%""
  set "TLS_ON=1"
)
if defined TLS_ON echo  HTTPS: https://IP-DEL-SERVER:%TLS_PORT%

if exist LESCIENZE_COMPLETO.iso (
  lescienze.exe --db data\library.db --covers copertine --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port 4557 --open %TLS_ARGS%
) else (
  echo ISO non trovata: avvio in modalita solo testo.
  lescienze.exe --db data\library.db --covers copertine --host 0.0.0.0 --port 4557 --open %TLS_ARGS%
)
pause
endlocal
