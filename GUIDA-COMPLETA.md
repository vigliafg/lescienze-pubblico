# Guida completa — dai due DVD al server Le Scienze

Questa guida accompagna l'utente Windows, macOS e Linux dalla copia dei due DVD originali al server Le Scienze funzionante. Tutti i contenuti (PDF, database, copertine) provengono dai DVD dell'utente. Il repository pubblico contiene solo programmi e istruzioni.

## 1. Cosa serve

- I due DVD originali del numero speciale, oppure i due file `LESCIENZE1.iso` e `LESCIENZE2.iso`.
- Un computer Windows 10/11, macOS o Linux a 64 bit.
- Circa **10 GB liberi** sul disco di destinazione.
- La cartella `bin` del proprio sistema, scaricata da questo repository.
- Nessun permesso di amministratore.

Spazio indicativo:

| File | Dimensione |
|---|---|
| `data/library.db` | circa 246 MB |
| `copertine/` | circa 8 MB |
| `LESCIENZE_COMPLETO.iso` | circa 8,5 GiB (9,1 GB decimali) |
| Estrazione temporanea dell'installer | circa 300 MB |

Il programma non crea una seconda copia dell'ISO: scrive direttamente il file finale.

## 2. Prepara la cartella di lavoro

Crea una cartella semplice, senza spazi o caratteri strani. Esempi:

- Windows: `C:\LesScienze`
- macOS/Linux: `~/LesScienze`

Dentro metti:

```
LESCIENZE1.iso
LESCIENZE2.iso
lescienze            (o lescienze.exe su Windows)
prepara-archivio     (o prepara-archivio.exe)
unifica-iso          (o unifica-iso.exe)
innoextract          (o innoextract.exe, dove disponibile)
```

Su Windows e Linux x86-64 `innoextract` è incluso nella cartella `bin`. Su macOS e Linux ARM64 si usa `innoextract` installato dal sistema oppure la cartella `app` estratta dal DVD, come spiegato sotto.

## 3. Verifica i programmi

Confronta i checksum con il file `SHA256SUMS` del repository.

### Windows

```powershell
certutil -hashfile .\prepara-archivio.exe SHA256
certutil -hashfile .\unifica-iso.exe SHA256
certutil -hashfile .\lescienze.exe SHA256
```

In alternativa:

```powershell
Get-FileHash .\prepara-archivio.exe -Algorithm SHA256
```

### macOS/Linux

```bash
sha256sum prepara-archivio unifica-iso lescienze
```

Su macOS, se `sha256sum` non c'è:

```bash
shasum -a 256 prepara-archivio unifica-iso lescienze
```

Se un valore non coincide, non usare il file: scaricalo di nuovo.

## 4. Estrai database e copertine dal DVD1

Il DVD1 contiene, dentro `setup.exe`, il database originale `LeScienze.db` e le 501 copertine. `prepara-archivio` li estrae e li converte nello schema usato dal server.

### Windows

```powershell
.\prepara-archivio.exe LESCIENZE1.iso LESCIENZE2.iso
```

Il programma usa `innoextract.exe` che deve stare nella stessa cartella. Produce:

```
data\library.db
copertine\000.jpg … 500.jpg
```

Output atteso:

```
Estrazione installer con ...\innoextract.exe
Sorgente DB: ...\app\data\LeScienze.db
LESCIENZE1.iso: 3950 PDF
LESCIENZE2.iso: 626 PDF
Conversione database...
  ... 500 articoli
  ...
Database: data\library.db
  articoli:   4576
  numeri:     501
  autori:     5322
  categorie:  51
  con testo:  4574
  copertine:  501
```

La conversione richiede qualche minuto.

### macOS

Opzione A — con Homebrew:

```bash
brew install innoextract
chmod +x prepara-archivio unifica-iso lescienze
./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso
```

Opzione B — senza `innoextract`, usando `install.dmg`:

1. Apri `LESCIENZE1.iso` nel Finder (doppio clic).
2. Apri `install.dmg`.
3. Copia la cartella `Le Scienze - 500 Numeri` in `~/LesScienze/app`.
4. Esegui:

```bash
./prepara-archivio --app-dir "$HOME/LesScienze/app/Le Scienze - 500 Numeri" LESCIENZE1.iso LESCIENZE2.iso
```

`--app-dir` deve puntare alla cartella che contiene `data/LeScienze.db` e `copertine/`.

### Linux

Su Linux x86-64 usa l'`innoextract` incluso:

```bash
chmod +x prepara-archivio unifica-iso lescienze innoextract
./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso
```

Su Linux ARM64 (Raspberry Pi 4/5) `innoextract` non è incluso. Installa quello del sistema:

```bash
sudo apt install innoextract
./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso
```

Se il pacchetto non è disponibile, estrai `install.dmg` con 7-Zip:

```bash
7z x install.dmg -oapp
./prepara-archivio --app-dir app/"Le Scienze - 500 Numeri" LESCIENZE1.iso LESCIENZE2.iso
```

### Se qualcosa non torna

- `innoextract non trovato`: metti `innoextract`/`innoextract.exe` accanto a `prepara-archivio` oppure installalo.
- `setup.exe non trovato nell'ISO`: stai usando un'ISO che non è il DVD1 originale.
- `database originale non trovato`: l'estrazione non è riuscita; usa `--app-dir` con la cartella estratta a mano.

## 5. Unisci i PDF in una sola ISO

Esegui:

### Windows

```powershell
.\unifica-iso.exe LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso
```

### macOS/Linux

```bash
./unifica-iso LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso
```

Output atteso:

```
LESCIENZE1.iso: 3950 PDF
LESCIENZE2.iso: 626 PDF
Totale: 4576 PDF (9099671836 byte, 8.5 GiB)
Scrittura: LESCIENZE_COMPLETO.iso
  100/4576 PDF
  ...
  4576/4576 PDF
PDF trovati: 4576
Fatto: LESCIENZE_COMPLETO.iso (8.5 GiB)
```

La scrittura richiede da 5 a 15 minuti, secondo la velocità del disco. Il programma legge le ISO senza montarle e senza estrarle.

Se il file esiste già, aggiungi `-forza`:

```powershell
.\unifica-iso.exe -forza LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso
```

### Verifica

```powershell
.\unifica-iso.exe -verifica LESCIENZE_COMPLETO.iso
```

Deve rispondere:

```
PDF trovati: 4576
MD5: OK (4576 file)
```

Il manifest si trova in `manifest\MD5SUMS-PDF` o accanto al programma. Se il programma non lo trova, puoi indicarlo:

```powershell
.\unifica-iso.exe -verifica -manifest manifest\MD5SUMS-PDF LESCIENZE_COMPLETO.iso
```

> L'MD5 dell'ISO completa non coincide con quello dell'ISO ufficiale. È normale: l'ISO ufficiale contiene anche database e copertine, la tua contiene solo i PDF. La verifica corretta è quella per singolo file.

## 6. Avvia il server

La cartella deve contenere:

```
data\library.db
copertine\
LESCIENZE_COMPLETO.iso
lescienze.exe
```

### Windows

```powershell
.\lescienze.exe --db data\library.db --covers copertine --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port 4557
```

Se compare SmartScreen: *Ulteriori informazioni* → *Esegui comunque*. Al primo avvio consenti l'accesso sulle reti private.

### macOS/Linux

```bash
chmod +x lescienze
./lescienze --db data/library.db --covers copertine --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port 4557
```

Apri nel browser:

```
http://localhost:4557
```

Da un tablet o da un altro dispositivo della stessa rete:

```
http://IP-DEL-COMPUTER:4557
```

### HTTPS (consigliato)

Nella stessa cartella metti anche `avvia.sh` (o `avvia.command` /
`avvia.bat`) e `genera-certificato.sh`, presenti in `bin/<sistema>`:

```bash
chmod +x avvia.sh genera-certificato.sh
./genera-certificato.sh
./avvia.sh
```

Il launcher rileva `tls/server.crt` e attiva HTTP + HTTPS; apri
`https://IP-DEL-COMPUTER:4559` e installa `tls/ca.crt` sui dispositivi.
Serve a scaricare senza le conferme di Chrome e a installare la PWA.
HTTP resta attivo per l'app Android e le API. Su Windows la generazione
del certificato richiede OpenSSL (Git for Windows o WSL).

Per fermare il server: `Ctrl+C`.

## 7. Verifica che i PDF si aprano

Apri un numero del **1968** e uno del **2010** dall'interfaccia. In alternativa, apri direttamente:

```
http://localhost:4557/pdf/677
http://localhost:4557/pdf/4224
```

Il primo è un articolo del 1968 (DVD2), il secondo del 2010 (DVD1). Se il browser scarica o apre due PDF, l'unione è riuscita.

## 8. Se hai i DVD fisici invece delle ISO

Puoi usare le cartelle montate. Servono circa 9,4 GB in più per copiare i PDF.

1. Copia la cartella `articoli` del DVD1 in `DVD1/articoli`.
2. Copia la cartella `articoli` del DVD2 in `DVD2/articoli`.
3. Unisci:

```bash
./unifica-iso DVD1 DVD2 LESCIENZE_COMPLETO.iso
```

Per database e copertine usa la cartella `app` dell'installer:

- Windows: esegui `setup.exe` dal DVD1, oppure `innoextract.exe setup.exe`, e passa `--app-dir`.
- macOS: apri `install.dmg` e copia `Le Scienze - 500 Numeri`.
- Linux: `7z x install.dmg` oppure `innoextract`.

Poi:

```bash
./prepara-archivio --app-dir /percorso/app LESCIENZE1.iso LESCIENZE2.iso
```

## 9. Se il server deve restare sempre acceso

Su Linux puoi avviare il server come servizio systemd. Esempio minimo:

```ini
[Unit]
Description=Le Scienze
After=local-fs.target

[Service]
WorkingDirectory=/home/utente/LesScienze
ExecStart=/home/utente/LesScienze/lescienze --db data/library.db --covers copertine --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port 4557
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Salvalo in `/etc/systemd/system/lescienze.service`, poi:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now lescienze
```

Apri la porta nel firewall:

```bash
sudo ufw allow 4557/tcp
```

## 10. Rilettura AI (facoltativa)

Il server funziona anche senza AI. La rilettura AI è un servizio esterno a pagamento: corregge gli errori OCR, aggiunge un aggiornamento con fonti e rigenera le figure originali del PDF. Parte solo quando la avvii da un articolo e mostra prima la stima dei costi.

### 10.1 Account e credito

1. Crea l'account: <https://openrouter.ai/sign-up> (Google, GitHub o email).
2. Apri **Credits**: <https://openrouter.ai/settings/credits>.
3. Aggiungi credito. L'acquisto minimo è **5 $**; consigliamo **10 $**, la soglia che sblocca anche 1.000 richieste al giorno ai modelli gratuiti. Con la commissione del 5,5% (minimo 0,80 $), 10 $ di credito costano **10,80 $**. Sono accettate carte, AliPay e USDC.

### 10.2 Chiave API

1. Apri **Keys**: <https://openrouter.ai/keys>.
2. Premi **Create Key**, chiamala per esempio «Le Scienze» e, se disponibile, imposta un limite di spesa.
3. Copia subito la chiave: viene mostrata una sola volta e inizia con `sk-or-v1-`.

### 10.3 Inserire la chiave nel server

1. Avvia il server e apri la pagina **AI** dal menu in alto, oppure vai a
   `http://localhost:4557/#/ai` (con HTTPS: `https://IP-DEL-SERVER:4559/#/ai`).
2. Nel campo **Inserisci la chiave OpenRouter** incolla la chiave.
3. Premi **Verifica e salva**: il server la controlla con OpenRouter, mostra
   credito e limite e la salva in `llm.key`, con permessi leggibili solo dal
   servizio. Vale subito, senza riavvio.
4. Se compare **Pronta** con la chiave mascherata e il credito, l'AI è attiva.
   Per sostituirla o rimuoverla usa i pulsanti della stessa pagina.

In alternativa, per un servizio o un'installazione manuale, crea il file
`llm.key` accanto al server:

```bash
printf '%s' 'sk-or-v1-...' > llm.key
chmod 600 llm.key
```

Se la chiave arriva da una variabile d'ambiente o da `llm.env`, la pagina la
mostra come gestita dall'amministratore e non permette di sovrascriverla:
modifica quel file e riavvia il server.

### 10.4 Costi e controllo

Prima di ogni rilettura compare la stima con modelli, ricerca web, figure e
totale; puoi escludere l'aggiornamento o le figure per spendere meno. A fine
lavorazione **Costo effettivo** mostra il costo reale riportato da OpenRouter.
Un articolo lungo con tre figure costa in genere pochi centesimi di dollaro.
Gli articoli già riletti restano in **«Altri articoli già tradotti»** e
riaprirli è gratis.

Spese e consumo: <https://openrouter.ai/activity>  
Modelli e prezzi: <https://openrouter.ai/models>

### 10.5 Sicurezza

- La chiave è una password: non condividerla, non pubblicarla e non metterla
  in screenshot.
- Se la esponi, revocala da <https://openrouter.ai/keys> e creane una nuova.
- Senza chiave il server non invia nulla all'esterno e resta sul percorso
  gratuito.

## 11. Note legali

- La procedura è riservata a chi possiede legittimamente i due DVD originali.
- L'archivio prodotto è per uso privato: non ridistribuirlo.
- Il repository pubblico non contiene PDF, database, copertine o ISO.
- *Le Scienze* è un marchio dei rispettivi titolari; questo progetto non è affiliato alla rivista.
