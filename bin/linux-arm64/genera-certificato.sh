#!/bin/sh
# Genera una CA locale e un certificato per questo server in ./tls.
# Il launcher (avvia.sh) lo rileva da solo e attiva HTTPS, mantenendo HTTP
# per l'app Android e le API.
#
#   ./genera-certificato.sh            crea il certificato se manca
#   ./genera-certificato.sh --force    rigenera il certificato del server
#   EXTRA_IPS="192.168.1.50" ./genera-certificato.sh
#   EXTRA_NAMES="lescienze.local" ./genera-certificato.sh
#
# Serve OpenSSL 1.1.1 o successivo (presente su Linux e macOS).
# Su Windows si esegue da Git Bash; se l'IP non viene rilevato:
#   EXTRA_IPS="192.168.1.50" ./genera-certificato.sh
set -eu

cd "$(dirname "$0")"
TLS_DIR=${TLS_DIR:-tls}
FORCE=0
if [ "${1:-}" = "--force" ]; then
  FORCE=1
fi

if [ -f "$TLS_DIR/server.crt" ] && [ -f "$TLS_DIR/server.key" ] && [ "$FORCE" != "1" ]; then
  echo "Esiste già $TLS_DIR/server.crt: niente da fare."
  echo "Per rigenerarlo: ./genera-certificato.sh --force"
  exit 0
fi

if ! command -v openssl >/dev/null 2>&1; then
  echo "OpenSSL non trovato." >&2
  echo "Installa openssl (Linux: pacchetto openssl; macOS: brew install openssl)." >&2
  exit 1
fi

mkdir -p "$TLS_DIR"
IPS="$TLS_DIR/.ips.$$"
UNIQ="$TLS_DIR/.ips-uniq.$$"
trap 'rm -f "$IPS" "$UNIQ"' EXIT
: > "$IPS"

# Indirizzi IPv4 della macchina, con metodi portabili.
if hostname -I >/dev/null 2>&1; then
  hostname -I 2>/dev/null | tr ' ' '\n' >> "$IPS" || true
fi
if command -v ipconfig >/dev/null 2>&1; then
  for iface in en0 en1 en2; do
    ipconfig getifaddr "$iface" 2>/dev/null >> "$IPS" || true
  done
  # Windows (Git Bash): "IPv4 Address" / "Indirizzo IPv4".
  ipconfig 2>/dev/null | tr -d '\r' | awk -F': ' '/IPv4/ {print $2}' | awk '{print $1}' >> "$IPS" || true
fi
if command -v ip >/dev/null 2>&1; then
  ip -4 -o addr show scope global 2>/dev/null | awk '{print $4}' | cut -d/ -f1 >> "$IPS" || true
fi
if [ -n "${EXTRA_IPS:-}" ]; then
  for ip in $EXTRA_IPS; do echo "$ip" >> "$IPS"; done
fi

grep -E '^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$' "$IPS" | sort -u > "$UNIQ" || true

HOST=$(hostname 2>/dev/null || echo lescienze)
HOST=${HOST%%.*}
if [ -z "$HOST" ]; then HOST=lescienze; fi

# Certificato della CA locale, riusato se già presente.
if [ ! -f "$TLS_DIR/ca.crt" ] || [ ! -f "$TLS_DIR/ca.key" ]; then
  cat > "$TLS_DIR/ca.cnf" <<'EOF'
[req]
distinguished_name=dn
x509_extensions=v3_ca
prompt=no
[dn]
CN=Le Scienze Local CA
O=Le Scienze
C=IT
[v3_ca]
basicConstraints=critical,CA:TRUE
keyUsage=critical,keyCertSign,cRLSign
subjectKeyIdentifier=hash
EOF
  echo "Creo la CA locale (10 anni)…"
  openssl req -x509 -newkey rsa:4096 -sha256 -days 3650 -nodes \
    -keyout "$TLS_DIR/ca.key" -out "$TLS_DIR/ca.crt" \
    -config "$TLS_DIR/ca.cnf"
  chmod 600 "$TLS_DIR/ca.key"
else
  echo "Uso la CA esistente in $TLS_DIR/ca.crt."
fi

# SAN: nomi e indirizzi con cui il server verrà raggiunto.
{
  echo "[req]"
  echo "distinguished_name=dn"
  echo "req_extensions=req_ext"
  echo "prompt=no"
  echo "[dn]"
  echo "CN=$HOST"
  echo "O=Le Scienze"
  echo "C=IT"
  echo "[req_ext]"
  echo "subjectAltName=@alt"
  echo "[alt]"
  i=1
  printf '%s\n' "localhost" "$HOST" "$HOST.local" ${EXTRA_NAMES:-} | sort -u | while IFS= read -r name; do
    [ -n "$name" ] || continue
    echo "DNS.$i=$name"
    i=$((i + 1))
  done
  j=1
  echo "IP.$j=127.0.0.1"
  j=2
  while IFS= read -r ip; do
    [ -n "$ip" ] || continue
    echo "IP.$j=$ip"
    j=$((j + 1))
  done < "$UNIQ"
} > "$TLS_DIR/san.cnf"

echo "Nomi e indirizzi del certificato:"
grep -E '^(DNS|IP)\.' "$TLS_DIR/san.cnf" | sed 's/^/  /'

echo "Creo il certificato del server (825 giorni)…"
openssl req -newkey rsa:2048 -nodes \
  -keyout "$TLS_DIR/server.key" -out "$TLS_DIR/server.csr" \
  -config "$TLS_DIR/san.cnf"
openssl x509 -req -in "$TLS_DIR/server.csr" \
  -CA "$TLS_DIR/ca.crt" -CAkey "$TLS_DIR/ca.key" -CAcreateserial \
  -out "$TLS_DIR/server.crt" -days 825 -sha256 \
  -extfile "$TLS_DIR/san.cnf" -extensions req_ext
chmod 600 "$TLS_DIR/server.key"
rm -f "$TLS_DIR/server.csr" "$TLS_DIR/ca.cnf" "$TLS_DIR/san.cnf"

echo
echo "Fatto: $TLS_DIR/server.crt e $TLS_DIR/server.key."
echo "La CA da installare sui dispositivi è $TLS_DIR/ca.crt."
echo
echo "Prossimi passi:"
echo "  1. riavvia il server: ./avvia.sh"
echo "     (il launcher rileva il certificato e attiva HTTPS)"
echo "  2. installa $TLS_DIR/ca.crt su PC, tablet e telefoni"
echo "     Istruzioni per ogni sistema: SICUREZZA.md"
echo "  3. se l'indirizzo IP del server cambia, rigenera con --force"
