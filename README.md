# Le Scienze — strumenti per i due DVD originali

Questo repository contiene la documentazione e i programmi per usare i **due DVD originali** del numero speciale di *Le Scienze* con il server Le Scienze. I due DVD non sono protetti: chi li possiede può usare questa procedura per uso privato.

Il repository **non contiene** PDF, database, copertine o ISO. Contiene solo programmi e istruzioni. I contenuti restano nei DVD dell'utente.

> **Non sai da dove iniziare?** Segui la [**procedura guidata passo passo**](https://vigliafg.github.io/lescienze-pubblico/): scegli il tuo sistema, scarica il pacchetto giusto e segui le istruzioni con i comandi già pronti.

## Cosa NON contiene questo repository

- i PDF degli articoli;
- il database `library.db`;
- le 501 copertine;
- l'ISO `LESCIENZE_COMPLETO.iso`;
- il pacchetto pronto con i contenuti.

I due DVD originali contengono già tutto: i PDF nella cartella `articoli` e, dentro l'installer del DVD1, il database originale `LeScienze.db` e le 501 copertine. Gli strumenti di questo repository li trasformano sul computer dell'utente.

## Requisiti legali

Usa questa procedura solo se possiedi legittimamente i due DVD originali. L'archivio che ottieni è per **uso privato**: non ridistribuirlo e non caricarlo su servizi pubblici. *Le Scienze* è un marchio dei rispettivi titolari; questo progetto non è affiliato alla rivista.

## Cosa ti serve

- I due DVD originali, oppure i due file `LESCIENZE1.iso` e `LESCIENZE2.iso`.
- Un computer Windows 10/11, macOS o Linux a 64 bit.
- Circa **10 GB liberi** (database, copertine e ISO).
- Nessun permesso di amministratore.

## Avvio rapido

Scarica dal repository la cartella `bin` del tuo sistema e mettila in una cartella di lavoro, per esempio `C:\LesScienze` su Windows o `~/LesScienze` su macOS/Linux. Metti nella stessa cartella anche `LESCIENZE1.iso` e `LESCIENZE2.iso`.

### Windows

```powershell
.\prepara-archivio.exe LESCIENZE1.iso LESCIENZE2.iso
.\unifica-iso.exe LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso
.\lescienze.exe --db data\library.db --covers copertine --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port 4557
```

Poi apri <http://localhost:4557>.

### macOS

```bash
chmod +x prepara-archivio unifica-iso lescienze
./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso
./unifica-iso LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso
./lescienze --db data/library.db --covers copertine --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port 4557
```

Su macOS `prepara-archivio` ha bisogno di `innoextract` (Homebrew) oppure della cartella `app` estratta da `install.dmg`; la guida completa spiega entrambi i modi.

### Linux

```bash
chmod +x prepara-archivio unifica-iso lescienze
./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso
./unifica-iso LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso
./lescienze --db data/library.db --covers copertine --iso LESCIENZE_COMPLETO.iso --host 0.0.0.0 --port 4557
```

### HTTPS (facoltativo, consigliato)

Nella cartella del tuo sistema trovi `avvia.sh` (o `avvia.command` /
`avvia.bat`) e `genera-certificato.sh`. Il launcher attiva HTTPS da solo
quando esistono `tls/server.crt` e `tls/server.key`:

```bash
chmod +x avvia.sh genera-certificato.sh
./genera-certificato.sh      # CA locale + certificato del server
./avvia.sh                   # HTTP + HTTPS
```

Poi apri `https://IP-DEL-SERVER:4559` e installa `tls/ca.crt` sui
dispositivi. Con HTTPS i download non chiedono conferme a Chrome e la PWA
si può installare. Su Windows la generazione richiede OpenSSL (Git for
Windows o WSL): in alternativa la procedura manuale è in
`GUIDA-COMPLETA.md`.

Su Linux ARM64 (Raspberry Pi 4/5) `innoextract` non è incluso: installalo con il gestore pacchetti o usa la cartella `app` estratta da `install.dmg`. La guida completa spiega come.

## Rilettura AI (facoltativa, a pagamento)

Il server funziona **senza AI**: ricerca, lettura, PDF ed export sono gratuiti. La rilettura AI corregge l'OCR, aggiunge un aggiornamento con fonti e rigenera le figure originali; parte solo se la avvii da un articolo, dopo la stima dei costi.

1. **Crea l'account OpenRouter** — <https://openrouter.ai/sign-up>
2. **Aggiungi credito** — <https://openrouter.ai/settings/credits>
   L'acquisto minimo è 5 $; consigliamo **10 $**, la soglia che sblocca anche 1.000 richieste/giorno ai modelli gratuiti. Con la commissione del 5,5% (minimo 0,80 $), 10 $ di credito costano **10,80 $**.
3. **Crea la chiave API** — <https://openrouter.ai/keys>
   Copiala subito: viene mostrata una sola volta e inizia con `sk-or-v1-`.
4. **Incollala nel server** — apri la pagina **AI** del server
   (<http://localhost:4557/#/ai> oppure `https://IP-DEL-SERVER:4559/#/ai`),
   incolla la chiave nel campo *Inserisci la chiave OpenRouter* e premi
   **Verifica e salva**. La chiave viene salvata in `llm.key` sul server
   (leggibile solo dal servizio) e vale subito, senza riavvio.
5. **Controlla la spesa** — <https://openrouter.ai/activity>

La chiave è una password: non condividerla e, se la esponi, revocala dalle
Keys e creane una nuova. Per rimuoverla, usa **Rimuovi la chiave** nella
pagina AI. La procedura illustrata è nella
[guida guidata](https://vigliafg.github.io/lescienze-pubblico/), passo 9.

## Cosa producono i due strumenti

```
LESCIENZE1.iso + LESCIENZE2.iso
        │
        ├─ prepara-archivio
        │     ├─ data/library.db      database normalizzato per il server
        │     └─ copertine/           501 copertine
        │
        └─ unifica-iso
              └─ LESCIENZE_COMPLETO.iso   4.576 PDF in /ARTICOLI
```

- `prepara-archivio` estrae `setup.exe` dal DVD1, legge `data/LeScienze.db` e `copertine/`, converte il database nello schema del server e verifica i conteggi.
- `unifica-iso` legge i nomi Joliet da `/articoli` dei due DVD, unisce i PDF in un'unica ISO e verifica nomi, dimensioni e MD5.

## Verifica

Dopo l'unione:

```bash
./unifica-iso -verifica LESCIENZE_COMPLETO.iso
```

Deve riportare:

```
PDF trovati: 4576
MD5: OK (4576 file)
```

Il manifest `MD5SUMS-PDF` è incluso nel repository. L'MD5 viene controllato automaticamente se il file si trova accanto al programma o in `manifest/MD5SUMS-PDF`.

Lo SHA256 dell'ISO prodotta **non** è uguale a quello dell'ISO ufficiale: quella ufficiale contiene anche database e copertine, mentre la tua contiene solo i PDF. La verifica corretta è quella per singolo file.

## Contenuto del repository

```
README.md               questo file
GUIDA-COMPLETA.md       procedura dettagliata Windows, macOS e Linux
TECNICA.md              come funzionano gli strumenti e il formato ISO
PROBLEMI.md             errori comuni e soluzioni
LICENSE                 licenza MIT per i nostri programmi
LICENSE-DOCS            licenza CC BY-NC-SA 4.0 per la documentazione
THIRD-PARTY.md          innoextract (licenza ZLIB) e altre componenti
SHA256SUMS              checksum dei binari e dei manifest
genera-certificato.sh   CA locale e certificato per HTTPS
avvia/                  launcher per Linux, macOS e Windows
manifest/
  pdf-attesi.txt        i 4.576 nomi dei PDF attesi
  MD5SUMS-PDF           MD5 di ogni PDF
bin/
  windows-amd64/        lescienze.exe, prepara-archivio.exe,
                        unifica-iso.exe, innoextract.exe
  darwin-amd64/         gli stessi programmi per Mac Intel
  darwin-arm64/         gli stessi programmi per Mac Apple Silicon
  linux-amd64/          gli stessi programmi per Linux Intel/AMD
  linux-arm64/          gli stessi programmi per Raspberry Pi e ARM64
```

## Licenze

- I programmi `lescienze`, `prepara-archivio` e `unifica-iso` sono distribuiti con licenza **MIT**.
- La documentazione è distribuita con licenza **CC BY-NC-SA 4.0**.
- `innoextract` è distribuito con licenza **ZLIB**; i dettagli sono in `THIRD-PARTY.md`.

I contenuti dell'archivio (PDF, database, copertine) non sono coperti da queste licenze e non sono distribuiti in questo repository.

## Documentazione completa

- [GUIDA-COMPLETA.md](GUIDA-COMPLETA.md) — procedura passo passo per Windows, macOS e Linux.
- [TECNICA.md](TECNICA.md) — struttura dei DVD, schema del database, formato ISO, verifica.
- [PROBLEMI.md](PROBLEMI.md) — errori comuni e soluzioni.
