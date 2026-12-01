# Problemi comuni

## Windows

### «Windows ha protetto il PC» / SmartScreen

Clicca *Ulteriori informazioni* → *Esegui comunque*. I programmi non sono firmati digitalmente.

### `prepara-archivio.exe` non viene riconosciuto

In PowerShell serve `.\` davanti al nome:

```powershell
.\prepara-archivio.exe LESCIENZE1.iso LESCIENZE2.iso
```

### `innoextract non trovato`

Metti `innoextract.exe` nella stessa cartella di `prepara-archivio.exe`. È incluso in `bin\windows-amd64\`.

### Il file si ferma a 4 GB o «spazio insufficiente»

Il disco di destinazione deve essere **NTFS o exFAT**, non FAT32. Servono almeno 10 GB liberi. Le chiavette USB vecchie sono spesso FAT32.

### Accesso negato

Non usare `C:\Program Files`. Lavora in `C:\LesScienze` o in un'altra cartella normale.

### L'antivirus blocca `innoextract.exe` o i programmi

Può essere un falso positivo. Verifica prima lo SHA256 con `certutil` e confrontalo con `SHA256SUMS`. Se coincide, aggiungi un'eccezione.

### Il server parte in modalità solo testo

L'ISO non è nella cartella o ha un nome diverso. Deve chiamarsi `LESCIENZE_COMPLETO.iso`, oppure devi passare `--iso` con il percorso corretto.

### «database non trovato»

Manca `data\library.db`. Esegui `prepara-archivio.exe` nella cartella del server, oppure controlla di aver estratto tutto il pacchetto.

## macOS

### «Impossibile aprire l'app perché proviene da uno sviluppatore non identificato»

Tasto destro sul file → *Apri* → *Apri*, oppure:

```bash
xattr -d com.apple.quarantine prepara-archivio unifica-iso lescienze
```

### `innoextract` non trovato

Installa Homebrew e poi:

```bash
brew install innoextract
```

Oppure usa la cartella `app` estratta da `install.dmg`:

```bash
./prepara-archivio --app-dir "$HOME/LesScienze/app/Le Scienze - 500 Numeri" LESCIENZE1.iso LESCIENZE2.iso
```

`--app-dir` deve contenere `data/LeScienze.db` e `copertine/`.

### Il Mac blocca i programmi scaricati

Esegui:

```bash
chmod +x prepara-archivio unifica-iso lescienze
```

## Linux

### `innoextract` non trovato

Su x86-64 usa il binario incluso nella cartella `bin/linux-amd64/`. Su ARM64:

```bash
sudo apt install innoextract
```

Se non è disponibile, estrai `install.dmg`:

```bash
7z x install.dmg -oapp
./prepara-archivio --app-dir app/"Le Scienze - 500 Numeri" LESCIENZE1.iso LESCIENZE2.iso
```

### «Permesso negato»

```bash
chmod +x prepara-archivio unifica-iso lescienze innoextract
```

### Il server non è raggiungibile da un altro dispositivo

Avvia con `--host 0.0.0.0` e apri la porta:

```bash
sudo ufw allow 4557/tcp
```

## Tutti i sistemi

### `unifica-iso` dice «attesi 4576 PDF, trovati ...»

Una delle due ISO è incompleta, danneggiata o non è quella originale. Controlla di aver usato `LESCIENZE1.iso` e `LESCIENZE2.iso` del numero speciale.

### `unifica-iso -verifica` dice «MD5 ... atteso ...»

Il PDF nell'ISO non è identico a quello atteso. Può dipendere da un'ISO di partenza diversa o danneggiata. Rifai l'unione dai DVD originali.

### Il server dice «PDF assente dal supporto»

L'ISO non contiene quel PDF. Esegui `unifica-iso -verifica` e controlla i conteggi. Se l'ISO è quella ufficiale, assicurati di passarla con `--iso`.

### Ho usato l'ISO ufficiale e lo SHA256 non coincide

L'ISO ufficiale ha un SHA256 noto, ma la ISO che costruisci tu è diversa: contiene solo i PDF e viene scritta con un altro ordine. Non confrontare lo SHA256 dell'immagine intera; usa il manifest per singolo file.

### Non ho spazio per una copia intermedia

`unifica-iso` non crea una cartella temporanea: legge le due ISO e scrive direttamente l'ISO finale. Servono comunque circa 10 GB liberi per il file di uscita.

### I due DVD fisici e un solo lettore

Copia le cartelle `articoli` dei due dischi in `DVD1/articoli` e `DVD2/articoli`, poi:

```bash
./unifica-iso DVD1 DVD2 LESCIENZE_COMPLETO.iso
```

Per database e copertine usa la cartella `app` dell'installer, come descritto nella guida completa.

### Il nome del file PDF è in maiuscolo o minuscolo

Il server non distingue maiuscole/minuscole. Non rinominare i PDF a mano: usa gli strumenti.
