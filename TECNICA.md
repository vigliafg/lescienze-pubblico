# Note tecniche

Questa pagina spiega cosa contengono i DVD, cosa fanno gli strumenti e perché il server ha bisogno di tre file distinti.

## 1. I due DVD originali

### DVD1

```
/articoli/            3950 PDF   (1975–2010 + rubrica matematica dal 1968)
/setup.exe            installer Inno Setup per Windows
/install.dmg          immagine macOS
/leggimi.pdf
/leggimi.txt
```

Dentro `setup.exe` (e dentro `install.dmg`) ci sono:

```
app/data/LeScienze.db        database SQLite originale, circa 163,5 MiB
app/copertine/000.jpg … 500.jpg    501 copertine
```

### DVD2

```
/articoli/            626 PDF    (1968–1974, articoli non matematici)
```

I nomi utili sono quelli **Joliet** (`1968_001_M.pdf`, `1968_000_1.pdf`). I nomi ISO9660 sono in formato 8.3 (`1968001M.PDF`, `1968_000.PDF`) e non corrispondono al database del server.

### Il database originale

`LeScienze.db` contiene:

| Tabella | Contenuto |
|---|---|
| `Articoli` | 4.576 articoli: titolo, abstract, file PDF, rivista, rubrica |
| `Riviste` | 501 numeri: anno, numero, mese, copertina |
| `Autori` | 5.322 autori |
| `Categorie` | 51 categorie |
| `Rubriche` | 6 rubriche |
| `RicercaEstesa` | testo OCR completo (4.574 articoli) |
| `Articoli_Autori`, `Articoli_Categorie` | collegamenti |

Il testo è misto UTF-8/CP1252, con errori OCR tipici del 2010.

## 2. Perché serve `library.db`

Il server **non legge** `LeScienze.db`. Usa `library.db`, uno schema normalizzato:

```
issues, articles, authors, categories, rubriche,
article_authors, article_categories, meta
search  (FTS5, tokenizer unicode61 remove_diacritics 2)
```

`prepara-archivio` fa la conversione:

1. estrae `setup.exe` dall'ISO;
2. esegue `innoextract -s -d ... setup.exe`;
3. legge `app/data/LeScienze.db` e `app/copertine/`;
4. decodifica il testo (UTF-8/CP1252);
5. normalizza accenti, virgolette OCR, refusi di pagina e spazi;
6. rimuove dai corpi il titolo, la firma degli autori e l'abstract già mostrati nella scheda;
7. costruisce l'indice FTS5;
8. copia le 501 copertine;
9. verifica i conteggi con lo stesso lettore del server.

La normalizzazione è conservativa. La versione ufficiale dell'archivio è stata prodotta con la stessa pipeline più la separazione delle parole incollate tramite dizionario Hunspell; il database generato dagli strumenti pubblici è comunque completo e ricercabile.

## 3. Perché serve una ISO unica

Il server cerca i PDF per nome file in:

```
ARTICOLI/<nome>
```

oppure nella radice dell'ISO. La ricerca non distingue maiuscole/minuscole. Altre cartelle, per esempio `DVD1/ARTICOLI/`, non vengono trovate.

`unifica-iso`:

1. apre le due ISO e legge i nomi Joliet da `/articoli`;
2. scarta i file che non sono `.pdf`;
3. rileva i duplicati (se lo stesso nome compare su entrambe le ISO, confronta il contenuto e li salta solo se identici);
4. scrive un'ISO 9660 livello 3 con albero Joliet;
5. mette tutti i PDF in `/ARTICOLI`;
6. verifica numero, nomi e dimensioni; con `-verifica` controlla anche gli MD5.

L'ISO prodotta contiene **solo i PDF**: circa 8,5 GiB. L'ISO ufficiale è più grande (9.371.428.864 byte) perché contiene anche `data/library.db`, le copertine e l'indice.

## 4. Manifest e checksum

Nel repository:

- `manifest/pdf-attesi.txt`: i 4.576 nomi attesi, uno per riga;
- `manifest/MD5SUMS-PDF`: `md5  nome` per ogni PDF.

`unifica-iso -verifica` usa il manifest per controllare ogni file. Se il manifest non viene indicato, lo cerca accanto al programma o in `manifest/MD5SUMS-PDF`.

Lo SHA256 dell'ISO prodotta **non** coincide con quello dell'ISO ufficiale: cambiano i metadati, l'ordine e il contenuto (solo PDF). Non usare lo SHA256 dell'ISO ufficiale per verificare una ISO ricostruita: usa il manifest per file.

## 5. Struttura finale

```
LesScienze/
  lescienze            server
  prepara-archivio     convertitore database/copertine
  unifica-iso          unione PDF
  innoextract          estratore installer (dove disponibile)
  data/library.db      database normalizzato
  copertine/           501 copertine
  LESCIENZE_COMPLETO.iso   4.576 PDF in /ARTICOLI
```

## 6. Codici di uscita

`unifica-iso`:

| Codice | Significato |
|---|---|
| 0 | successo |
| 1 | errore di uso, I/O o scrittura |
| 2 | verifica fallita (conteggio, MD5, file mancante) |

`prepara-archivio`:

| Codice | Significato |
|---|---|
| 0 | successo |
| 1 | errore di estrazione, conversione o verifica |

## 7. Perché il repository è senza contenuti

I PDF, il database e le copertine sono materiale editoriale. Il repository pubblico distribuisce solo codice e istruzioni; i contenuti vengono letti dai DVD dell'utente e trasformati localmente. In questo modo:

- non si redistribuisce materiale protetto;
- ogni utente usa la propria copia legittima;
- il repository resta piccolo e verificabile.
