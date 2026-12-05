(function () {
  "use strict";

  const RELEASE = "v0.1.3";
  const DOWNLOAD = "https://github.com/vigliafg/lescienze-pubblico/releases/download/" + RELEASE + "/";
  const REPO = "https://github.com/vigliafg/lescienze-pubblico";
  const GUIDE = REPO + "/blob/main/GUIDA-COMPLETA.md";

  const PLATFORMS = {
    windows: {
      label: "Windows 10/11",
      short: "Windows",
      zip: "lescienze-windows-amd64.zip",
      folder: "lescienze-windows-amd64",
      example: "C:\\LesScienze",
      exe: true,
      shell: "PowerShell",
      launcher: "avvia.bat",
      start: ".\\avvia.bat",
      chmod: "",
      prep: ".\\prepara-archivio.exe LESCIENZE1.iso LESCIENZE2.iso",
      unify: ".\\unifica-iso.exe LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso",
      verify: ".\\unifica-iso.exe -verifica LESCIENZE_COMPLETO.iso",
      hash: "Get-FileHash .\\lescienze.exe -Algorithm SHA256",
      inno: "innoextract.exe è già incluso nel pacchetto.",
      files: ["lescienze.exe", "prepara-archivio.exe", "unifica-iso.exe", "innoextract.exe", "avvia.bat", "genera-certificato.sh", "SHA256SUMS", "LEGGIMI.txt"]
    },
    macIntel: {
      label: "macOS Intel",
      short: "macOS Intel",
      zip: "lescienze-macos-intel.zip",
      folder: "lescienze-macos-intel",
      example: "~/LesScienze",
      exe: false,
      shell: "Terminale",
      launcher: "avvia.command",
      start: "./avvia.command",
      chmod: "chmod +x lescienze prepara-archivio unifica-iso avvia.command genera-certificato.sh",
      prep: "./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso",
      unify: "./unifica-iso LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso",
      verify: "./unifica-iso -verifica LESCIENZE_COMPLETO.iso",
      hash: "shasum -a 256 -c SHA256SUMS",
      inno: "innoextract non è incluso su macOS. Installalo con Homebrew: <code class='inline'>brew install innoextract</code>. Se non hai Homebrew, vedi il capitolo 8 della guida completa.",
      files: ["lescienze", "prepara-archivio", "unifica-iso", "avvia.command", "genera-certificato.sh", "SHA256SUMS", "LEGGIMI.txt"]
    },
    macApple: {
      label: "macOS Apple Silicon",
      short: "macOS Apple Silicon",
      zip: "lescienze-macos-apple.zip",
      folder: "lescienze-macos-apple",
      example: "~/LesScienze",
      exe: false,
      shell: "Terminale",
      launcher: "avvia.command",
      start: "./avvia.command",
      chmod: "chmod +x lescienze prepara-archivio unifica-iso avvia.command genera-certificato.sh",
      prep: "./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso",
      unify: "./unifica-iso LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso",
      verify: "./unifica-iso -verifica LESCIENZE_COMPLETO.iso",
      hash: "shasum -a 256 -c SHA256SUMS",
      inno: "innoextract non è incluso su macOS. Installalo con Homebrew: <code class='inline'>brew install innoextract</code>. Se non hai Homebrew, vedi il capitolo 8 della guida completa.",
      files: ["lescienze", "prepara-archivio", "unifica-iso", "avvia.command", "genera-certificato.sh", "SHA256SUMS", "LEGGIMI.txt"]
    },
    linuxAmd64: {
      label: "Linux Intel/AMD",
      short: "Linux Intel/AMD",
      zip: "lescienze-linux-amd64.zip",
      folder: "lescienze-linux-amd64",
      example: "~/LesScienze",
      exe: false,
      shell: "terminale",
      launcher: "avvia.sh",
      start: "./avvia.sh",
      chmod: "chmod +x lescienze prepara-archivio unifica-iso avvia.sh genera-certificato.sh",
      prep: "./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso",
      unify: "./unifica-iso LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso",
      verify: "./unifica-iso -verifica LESCIENZE_COMPLETO.iso",
      hash: "sha256sum -c SHA256SUMS",
      inno: "innoextract è già incluso nel pacchetto per Linux Intel/AMD.",
      files: ["lescienze", "prepara-archivio", "unifica-iso", "innoextract", "avvia.sh", "genera-certificato.sh", "SHA256SUMS", "LEGGIMI.txt"]
    },
    linuxArm64: {
      label: "Raspberry Pi / Linux ARM64",
      short: "Raspberry Pi",
      zip: "lescienze-linux-arm64.zip",
      folder: "lescienze-linux-arm64",
      example: "~/LesScienze",
      exe: false,
      shell: "terminale",
      launcher: "avvia.sh",
      start: "./avvia.sh",
      chmod: "chmod +x lescienze prepara-archivio unifica-iso avvia.sh genera-certificato.sh",
      prep: "./prepara-archivio LESCIENZE1.iso LESCIENZE2.iso",
      unify: "./unifica-iso LESCIENZE1.iso LESCIENZE2.iso LESCIENZE_COMPLETO.iso",
      verify: "./unifica-iso -verifica LESCIENZE_COMPLETO.iso",
      hash: "sha256sum -c SHA256SUMS",
      inno: "Su Raspberry Pi e Linux ARM64 installa innoextract dal sistema: <code class='inline'>sudo apt install innoextract</code> (Debian, Ubuntu, Raspberry Pi OS).",
      files: ["lescienze", "prepara-archivio", "unifica-iso", "avvia.sh", "genera-certificato.sh", "SHA256SUMS", "LEGGIMI.txt"]
    }
  };

  const state = { step: 0, platform: null };
  const host = document.getElementById("stepHost");
  const progress = document.getElementById("progress");
  const backBtn = document.getElementById("back");
  const nextBtn = document.getElementById("next");

  const $ = (sel, root) => (root || document).querySelector(sel);
  const p = () => (state.platform ? PLATFORMS[state.platform] : null);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
  }[c]));

  function cmd(code) {
    return `<div class="cmd"><pre><code>${esc(code)}</code></pre>` +
      `<button class="copy" type="button" data-copy>copia</button></div>`;
  }

  function ul(items) {
    return "<ul>" + items.map((x) => `<li>${x}</li>`).join("") + "</ul>";
  }

  function box(kind, title, body) {
    return `<div class="box ${kind}"><b>${title}</b>${body}</div>`;
  }

  function linkCard(href, title, sub) {
    return `<a class="linkcard" href="${href}" target="_blank" rel="noopener"><strong>${title}</strong><span>${sub}</span></a>`;
  }

  function shellHelp() {
    const plat = p();
    if (!plat) return "";
    if (state.platform === "windows") {
      return `<div class="box"><b>Apri PowerShell nella cartella giusta</b>
        Apri la cartella con Esplora file, fai clic con il tasto destro su uno spazio vuoto e scegli
        <em>Apri nel terminale</em> (oppure <em>Apri in PowerShell</em>). I comandi qui sotto iniziano
        con <code class="inline">.\\</code> proprio perché vanno eseguiti dentro quella cartella.</div>`;
    }
    return `<div class="box"><b>Apri il Terminale nella cartella giusta</b>
      Apri ${plat.shell}, scrivi <code class="inline">cd</code> seguito da uno spazio, poi trascina la
      cartella dentro la finestra del Terminale e premi Invio. In alternativa:
      ${cmd(`cd ${plat.example}`)}</div>`;
  }

  function folderTree() {
    const plat = p();
    if (!plat) return "";
    return `<div class="box"><b>Alla fine la cartella deve contenere</b>
      ${ul(plat.files.map((f) => `<code class="inline">${esc(f)}</code>`))}
      <p class="small" style="margin:8px 0 0">Più avanti compariranno anche
      <code class="inline">data/library.db</code>, <code class="inline">copertine/</code> e
      <code class="inline">LESCIENZE_COMPLETO.iso</code>.</p></div>`;
  }

  const STEPS = [
    { title: "Prima di iniziare", render: renderIntro },
    { title: "Scegli il computer", render: renderPlatform },
    { title: "Scarica i programmi", render: renderDownload },
    { title: "Metti le ISO nella cartella", render: renderISOs },
    { title: "Crea database e copertine", render: renderPrepare },
    { title: "Unisci i PDF in una ISO", render: renderUnify },
    { title: "Avvia il server", render: renderStart },
    { title: "HTTPS e altri dispositivi", render: renderHTTPS },
    { title: "Rilettura AI e chiave OpenRouter", render: renderAI },
    { title: "Problemi e checklist", render: renderHelp }
  ];

  function renderIntro() {
    return `
      <div class="step-kicker">Passo 1 di ${STEPS.length}</div>
      <h2>Prima di iniziare: cosa ti serve</h2>
      <p class="intro">Il server Le Scienze non contiene i contenuti: li ricava dai due DVD originali del numero speciale. La procedura è completamente locale, non invia niente a Internet e non richiede di installare Go, Python o altri programmi.</p>
      <div class="grid2">
        <div class="box"><b>Ti servono</b>
          ${ul([
            "i due DVD originali, oppure i due file <code class='inline'>LESCIENZE1.iso</code> e <code class='inline'>LESCIENZE2.iso</code>;",
            "un computer Windows, macOS o Linux a 64 bit;",
            "circa <b>10 GB liberi</b> oltre allo spazio occupato dalle ISO;",
            "un po' di pazienza: l'unione dei PDF richiede alcuni minuti."
          ])}
        </div>
        <div class="box"><b>Non ti serve</b>
          ${ul([
            "connessione a Internet (solo per scaricare i programmi);",
            "permessi di amministratore, salvo installare <code class='inline'>innoextract</code> su macOS o Raspberry Pi;",
            "una chiave API: la rilettura AI è opzionale e si attiva dopo, con il passo 9."
          ])}
        </div>
      </div>
      <h3>Come funziona</h3>
      <p>Due programmi fanno tutto il lavoro:</p>
      <ol>
        <li><b>prepara-archivio</b> apre l'installer del DVD1 e crea il database e le 501 copertine;</li>
        <li><b>unifica-iso</b> prende i PDF da entrambi i DVD e li mette in un'unica ISO, così il server non chiede mai di cambiare disco.</li>
      </ol>
      <p>Alla fine avrai una cartella con i programmi, il database, le copertine e l'ISO. Da quella cartella avvii il server e apri il browser.</p>
      ${box("warn", "Usa solo i tuoi DVD", "Questa procedura è per uso privato di chi possiede i DVD originali. Non ridistribuire l'archivio che ottieni.")}
      <p class="small">Tempo indicativo: 15–30 minuti, più il tempo di copia dei file. Puoi fermarti e riprendere: i passaggi già completati restano.</p>`;
  }

  function renderPlatform() {
    const cards = [
      ["windows", "Windows", "PC con Windows 10 o 11", "La maggior parte dei PC."],
      ["macIntel", "macOS Intel", "Mac con processore Intel", "Menu Apple > Informazioni su questo Mac > Chip: Intel."],
      ["macApple", "macOS Apple Silicon", "Mac con chip Apple M1/M2/M3/M4", "Menu Apple > Informazioni su questo Mac > Chip: Apple M…"],
      ["linuxAmd64", "Linux Intel/AMD", "PC con Linux a 64 bit", "Ubuntu, Fedora, Debian, Mint…"],
      ["linuxArm64", "Raspberry Pi / ARM64", "Raspberry Pi 4/5 o Linux ARM64", "Il computer resta acceso e consuma poco."]
    ];
    return `
      <div class="step-kicker">Passo 2 di ${STEPS.length}</div>
      <h2>Su quale computer lo installi?</h2>
      <p class="intro">Scegli il sistema del computer che farà da server. Non serve scegliere il dispositivo con cui leggerai gli articoli: il server può essere un PC e i lettori tablet o telefoni.</p>
      <div class="choices" id="platformChoices">
        ${cards.map(([id, title, sub, hint]) => `
          <button class="choice ${state.platform === id ? "on" : ""}" type="button" data-platform="${id}">
            <strong>${title}</strong><span>${sub}</span><span class="tiny">${hint}</span>
          </button>`).join("")}
      </div>
      <details>
        <summary>Non sai quale scegliere?</summary>
        ${ul([
          "<b>Windows:</b> quasi tutti i PC con Windows 10/11 sono adatti.",
          "<b>Mac:</b> menu Apple > <em>Informazioni su questo Mac</em>. Se alla voce <em>Chip</em> leggi Apple M1, M2, M3 o M4 scegli Apple Silicon; se leggi Intel scegli macOS Intel.",
          "<b>Raspberry Pi:</b> scegli ARM64. Il modello 4 o 5 con almeno 4 GB di RAM è consigliato.",
          "Se hai un PC Linux, nella maggior parte dei casi è Intel/AMD; per controllare scrivi <code class='inline'>uname -m</code>: se risponde <code class='inline'>x86_64</code> è Intel/AMD, se risponde <code class='inline'>aarch64</code> è ARM64."
        ])}
      </details>`;
  }

  function renderDownload() {
    const plat = p();
    if (!plat) {
      state.step = 1;
      return renderPlatform();
    }
    const url = DOWNLOAD + plat.zip;
    return `
      <div class="step-kicker">Passo 3 di ${STEPS.length}</div>
      <h2>Scarica i programmi per ${esc(plat.short)}</h2>
      <p class="intro">Scarica il pacchetto del tuo sistema. Contiene i programmi già compilati: non devi installare niente e non devi compilare il codice.</p>
      <p><a class="btn primary big" href="${url}" rel="noopener">Scarica ${esc(plat.zip)}</a></p>
      <p class="small">Il file arriva dalla release ufficiale <b>${RELEASE}</b> del repository pubblico. Se il pulsante non funziona, apri la pagina <a href="${REPO}/releases/tag/${RELEASE}">delle release</a> e scegli il file <code class="inline">${esc(plat.zip)}</code>.</p>

      <h3>1. Estrai tutto in una cartella semplice</h3>
      ${state.platform === "windows" ? `
        <p>Fai clic destro sullo ZIP, scegli <em>Estrai tutto</em> e indica una cartella breve, per esempio
        <code class="inline">C:\\LesScienze</code>. Non aprire i programmi direttamente dentro lo ZIP:
        prima vanno estratti.</p>` : `
        <p>Fai doppio clic sullo ZIP: macOS e Linux lo estraggono in una cartella. Spostala in una posizione
        semplice, per esempio <code class="inline">${esc(plat.example)}</code>.</p>`}
      ${box("warn", "Evita le cartelle sincronizzate", "Non tenere l'archivio dentro OneDrive, Dropbox o iCloud mentre lavori: 10 GB di file vengono sincronizzati e rallentano tutto. Sposta la cartella in una posizione locale.")}

      <h3>2. Controlla cosa c'è dentro</h3>
      ${folderTree()}

      <h3>3. Apri il terminale</h3>
      ${shellHelp()}

      ${state.platform === "windows" ? box("", "Se Windows mostra SmartScreen", "Clicca <em>Ulteriori informazioni</em> e poi <em>Esegui comunque</em>. Il programma non è firmato digitalmente, ma è compilato da questo progetto.") : ""}
      ${(state.platform === "macIntel" || state.platform === "macApple") ? box("", "Se macOS blocca il programma", "Fai clic destro sul programma e scegli <em>Apri</em> la prima volta. In alternativa: Impostazioni di Sistema > Privacy e sicurezza > <em>Apri comunque</em>.") : ""}

      <details>
        <summary>Verifica facoltativa dei file (SHA-256)</summary>
        <p>Nel pacchetto c'è <code class="inline">SHA256SUMS</code>. Se vuoi essere sicuro che i file siano integri:</p>
        ${cmd(plat.hash)}
        <p class="small">${state.platform === "windows"
          ? "Confronta l'hash di lescienze.exe con la riga corrispondente in SHA256SUMS."
          : "Il comando controlla tutti i file elencati e deve terminare con OK."}</p>
      </details>`;
  }

  function renderISOs() {
    const plat = p();
    return `
      <div class="step-kicker">Passo 4 di ${STEPS.length}</div>
      <h2>Metti le due ISO nella stessa cartella</h2>
      <p class="intro">Copia <code class="inline">LESCIENZE1.iso</code> e <code class="inline">LESCIENZE2.iso</code>
      nella cartella dei programmi, accanto a <code class="inline">${esc(plat.launcher)}</code>.</p>
      <div class="box"><b>La cartella deve essere così</b>
        ${ul([
          "<code class='inline'>LESCIENZE1.iso</code> — il primo DVD (contiene anche il database e le copertine nell'installer);",
          "<code class='inline'>LESCIENZE2.iso</code> — il secondo DVD;",
          plat.exe ? "<code class='inline'>lescienze.exe</code>, <code class='inline'>prepara-archivio.exe</code>, <code class='inline'>unifica-iso.exe</code>" : "<code class='inline'>lescienze</code>, <code class='inline'>prepara-archivio</code>, <code class='inline'>unifica-iso</code>",
          "<code class='inline'>avvia." + (state.platform === "windows" ? "bat" : state.platform === "macIntel" || state.platform === "macApple" ? "command" : "sh") + "</code>"
        ])}
      </div>
      <p>Se i tuoi file hanno nomi diversi, va bene lo stesso: cambia i nomi nei comandi dei prossimi passi.</p>
      ${box("warn", "Hai i DVD fisici, non le ISO?", "La procedura è possibile ma più lunga: bisogna copiare le cartelle <code class='inline'>articoli</code> e la cartella <code class='inline'>app</code> dell'installer. Segui il <a href='" + GUIDE + "#8-se-hai-i-dvd-fisici-invece-delle-iso'>capitolo 8 della guida completa</a>. Questa procedura guidata assume che tu abbia i due file ISO.")}
      <p class="small">Spazio: le due ISO occupano complessivamente circa 9,4 GB. Lascia almeno altri 10 GB liberi per database, copertine e ISO finale.</p>`;
  }

  function renderPrepare() {
    const plat = p();
    return `
      <div class="step-kicker">Passo 5 di ${STEPS.length}</div>
      <h2>Crea database e copertine</h2>
      <p class="intro">Questo passaggio legge l'installer dentro il DVD1, estrae il database originale e le 501 copertine, e li converte nel formato usato dal server. Non modifica i DVD né le ISO.</p>
      ${plat.chmod ? `<p>La prima volta rendi eseguibili i programmi:</p>${cmd(plat.chmod)}` : ""}
      <p>Poi esegui:</p>
      ${cmd(plat.prep)}
      <div class="box ok"><b>Cosa deve apparire</b>
        ${ul([
          "un messaggio con il numero di articoli (4.576) e di numeri (501);",
          "una nuova cartella <code class='inline'>data/</code> con dentro <code class='inline'>library.db</code> (circa 246 MB);",
          "una nuova cartella <code class='inline'>copertine/</code> con 501 file."
        ])}
        <p class="small" style="margin:8px 0 0">Tempo: 1–3 minuti. Se compare un errore, apri il pannello <em>Problemi</em> in fondo.</p>
      </div>
      ${plat.inno ? `<div class="box"><b>Nota su innoextract</b>${plat.inno}</div>` : ""}
      <p class="small">Se hai già eseguito questo passo e vuoi rifarlo, aggiungi <code class="inline">-forza</code> al comando per sovrascrivere i file esistenti.</p>`;
  }

  function renderUnify() {
    const plat = p();
    return `
      <div class="step-kicker">Passo 6 di ${STEPS.length}</div>
      <h2>Unisci i PDF in una sola ISO</h2>
      <p class="intro">I PDF sono divisi sui due DVD. Questo passaggio li copia tutti in un unico file, così il server li trova sempre senza chiedere di cambiare disco.</p>
      ${cmd(plat.unify)}
      <div class="box ok"><b>Cosa deve apparire</b>
        ${ul([
          "un avanzamento durante la copia;",
          "alla fine: <code class='inline'>PDF trovati: 4576</code> e <code class='inline'>MD5: OK (4576 file)</code>;",
          "un nuovo file <code class='inline'>LESCIENZE_COMPLETO.iso</code> di circa 8,5 GB."
        ])}
        <p class="small" style="margin:8px 0 0">Tempo: circa 6 minuti su un PC recente, di più su Raspberry Pi. Non chiudere il terminale.</p>
      </div>
      ${box("warn", "Spazio e file già esistente", "Servono circa 9 GB liberi. Se il file esiste già e vuoi rifarlo, aggiungi <code class='inline'>-forza</code> al comando.")}
      <details>
        <summary>Verifica facoltativa dell'ISO</summary>
        <p>Puoi controllare l'ISO senza avviare il server:</p>
        ${cmd(plat.verify)}
        <p class="small">Deve riportare 4.576 PDF e MD5 OK. Lo SHA-256 dell'ISO che ottieni non è uguale a quello dell'ISO ufficiale: quest'ultima contiene anche database e copertine.</p>
      </details>`;
  }

  function renderStart() {
    const plat = p();
    return `
      <div class="step-kicker">Passo 7 di ${STEPS.length}</div>
      <h2>Avvia il server e apri il browser</h2>
      <p class="intro">Ora tutto è pronto. Avvia il server con il launcher incluso: apre il browser da solo.</p>
      ${cmd(plat.start)}
      <p>Se il browser non si apre, vai manualmente a:</p>
      ${cmd("http://localhost:4557")}
      <div class="box ok"><b>Cosa deve apparire</b>
        ${ul([
          "la home di Le Scienze con la ricerca e i volumi;",
          "nel terminale, la riga <code class='inline'>in ascolto … :4557</code>.",
          "la prima volta Windows o macOS possono chiedere di consentire l'accesso alla rete: accetta per la rete privata."
        ])}
      </div>
      <h3>Prova che i PDF funzionino</h3>
      <p>Apri questi due indirizzi: il primo è un articolo del 1968 (DVD2), il secondo del 2010 (DVD1).</p>
      ${cmd("http://localhost:4557/pdf/677\nhttp://localhost:4557/pdf/4224")}
      <p>Se il browser apre o scarica due PDF, l'unione è riuscita.</p>
      <h3>Per fermare il server</h3>
      <p>Torna nel terminale e premi <b>Ctrl+C</b>. Su Windows puoi anche chiudere la finestra.</p>
      <details>
        <summary>Cambiare porta</summary>
        <p>Se la porta 4557 è già usata da un altro programma:</p>
        ${state.platform === "windows"
          ? cmd("$env:PORT=4558\n.\\avvia.bat")
          : cmd("PORT=4558 ./" + plat.launcher)}
        <p class="small">Poi apri <code class="inline">http://localhost:4558</code>.</p>
      </details>
      <p class="small">Il server è raggiungibile solo da questo computer finché non apri la rete: il passo successivo spiega come usarlo da tablet e telefoni.</p>`;
  }

  function renderHTTPS() {
    const plat = p();
    const isWin = state.platform === "windows";
    return `
      <div class="step-kicker">Passo 8 di ${STEPS.length}</div>
      <h2>Usarlo da tablet e telefono (e HTTPS)</h2>
      <p class="intro">Il server è già raggiungibile dagli altri dispositivi della stessa rete Wi‑Fi. HTTPS è facoltativo ma consigliato: senza HTTPS Chrome chiede una conferma a ogni download e la PWA non si può installare.</p>

      <h3>1. Trova l'indirizzo del computer server</h3>
      ${isWin ? cmd("ipconfig") : state.platform === "macIntel" || state.platform === "macApple" ? cmd("ipconfig getifaddr en0") : cmd("hostname -I")}
      <p>${isWin ? "Cerca la voce <em>Indirizzo IPv4</em>, per esempio <code class='inline'>192.168.1.50</code>." : "Il comando stampa l'indirizzo, per esempio <code class='inline'>192.168.1.50</code>."}</p>
      <p>Da un altro dispositivo collegato alla stessa Wi‑Fi apri:</p>
      ${cmd("http://IP-DEL-SERVER:4557")}
      ${box("warn", "Non funziona dal telefono?", "Controlla che server e telefono siano sulla stessa rete (non una rete ospiti), che il firewall del computer consenta la connessione e di aver usato l'indirizzo IP, non <code class='inline'>localhost</code>.")}

      <h3>2. Attiva HTTPS (consigliato)</h3>
      <p>Il pacchetto include <code class="inline">genera-certificato.sh</code>, che crea un certificato locale per il tuo indirizzo.${isWin ? " Su Windows serve OpenSSL: usa <b>Git Bash</b> (Git per Windows). Se l'indirizzo IP non viene rilevato: <code class=\"inline\">EXTRA_IPS=\"192.168.1.50\" ./genera-certificato.sh</code>." : ""}</p>
      ${isWin ? cmd("./genera-certificato.sh") : cmd("./genera-certificato.sh\n" + plat.start)}
      <p>${isWin ? "Poi chiudi Git Bash e avvia il server con <code class=\"inline\">avvia.bat</code> (doppio clic oppure <code class=\"inline\">.\\avvia.bat</code> in PowerShell)." : "Il launcher riconosce il certificato e attiva anche HTTPS."} Apri:</p>
      ${cmd("https://IP-DEL-SERVER:4559")}
      <p>La prima volta il browser avvisa che il certificato non è conosciuto: è normale, perché è un certificato locale. Per togliere l'avviso installa la CA <code class="inline">tls/ca.crt</code> sui dispositivi.</p>

      <details>
        <summary>Installare la CA su Windows</summary>
        <p>Fai doppio clic su <code class="inline">tls\\ca.crt</code>, scegli <em>Installa certificato</em> > <em>Computer locale</em> > <em>Archivio certificati attendibili</em> > <em>Autorità di certificazione radice attendibili</em>. Riavvia il browser.</p>
      </details>
      <details>
        <summary>Installare la CA su macOS</summary>
        <p>Fai doppio clic su <code class="inline">tls/ca.crt</code>: si apre Accesso Portachiavi. Trascinalo nel portachiavi <em>Sistema</em>, fai doppio clic sul certificato, apri <em>Fidati</em> e scegli <em>Fidati sempre</em>.</p>
      </details>
      <details>
        <summary>Installare la CA su Linux/Chrome</summary>
        ${cmd("certutil -d sql:$HOME/.pki/nssdb -A -t \"C,,\" -n \"Le Scienze Local CA\" -i tls/ca.crt")}
        <p class="small">Serve il pacchetto <code class="inline">libnss3-tools</code>.</p>
      </details>
      <details>
        <summary>Installare la CA su Android</summary>
        <p>Copia <code class="inline">ca.crt</code> sul telefono e aprilo. In alternativa: Impostazioni > Sicurezza > Crittografia e credenziali > Installa un certificato > Certificato CA. Il nome può variare leggermente tra produttori.</p>
      </details>
      <details>
        <summary>Installare la CA su iPhone/iPad</summary>
        <p>Invia <code class="inline">ca.crt</code> al dispositivo (AirDrop, email o file), installa il profilo, poi vai in Impostazioni > Generali > Informazioni > Impostazioni attendibilità certificati e attiva la fiducia per la CA.</p>
      </details>

      <h3>3. Installare la PWA (facoltativo)</h3>
      <p>Con HTTPS puoi installare l'interfaccia come app: su Chrome/Edge usa l'icona di installazione nella barra degli indirizzi; su iPhone/iPad apri Safari, tocca <em>Condividi</em> e poi <em>Aggiungi alla schermata Home</em>.</p>
      ${box("bad", "Solo rete locale", "Non esporre il server direttamente su Internet: non ha autenticazione. Se ti serve da fuori casa usa una VPN (per esempio Tailscale) o configura utente, password e HTTPS.")}`;
  }

  function renderAI() {
    return `
      <div class="step-kicker">Passo 9 di ${STEPS.length}</div>
      <h2>Rilettura AI: chiave OpenRouter e credito</h2>
      <p class="intro">Questa parte è <b>facoltativa</b>. Il server funziona già senza AI: ricerca, lettura, PDF ed export sono gratis. La rilettura AI corregge gli errori OCR, aggiunge un aggiornamento con fonti e rigenera le figure originali. È un servizio esterno <b>a pagamento</b> e parte solo se la avvii tu, dopo aver visto la stima dei costi.</p>

      <div class="grid2">
        <div class="box ok"><b>Con la chiave puoi</b>
          ${ul([
            "correggere accenti, spazi e parole incollate dall'OCR;",
            "aggiungere un riquadro di aggiornamento con fonti verificate;",
            "rigenerare le figure originali del PDF (solo edizione completa);",
            "esportare la versione AI in HTML, Markdown e PDF."
          ])}
        </div>
        <div class="box"><b>Senza chiave</b>
          ${ul([
            "tutto il resto continua a funzionare;",
            "nessun testo lascia il tuo computer;",
            "la pagina AI mostra «Non pronta» e non parte nessuna spesa."
          ])}
        </div>
      </div>

      <h3>1. Crea l'account OpenRouter</h3>
      <p>OpenRouter è il servizio che dà accesso ai modelli AI. Puoi registrarti con Google, GitHub o email; non serve una carta per creare l'account.</p>
      <div class="linkgrid">
        ${linkCard("https://openrouter.ai/sign-up", "Crea l'account OpenRouter", "openrouter.ai/sign-up")}
      </div>

      <h3>2. Aggiungi almeno 10 $ di credito</h3>
      <p>Dalla pagina <b>Credits</b> scegli l'importo e paga con carta, AliPay o USDC. L'acquisto minimo è <b>5 $</b>; questa guida consiglia <b>10 $</b>, la soglia che sblocca anche 1.000 richieste al giorno ai modelli gratuiti. Con la commissione del 5,5% (minimo 0,80 $), <b>10 $ di credito costano 10,80 $</b>.</p>
      <div class="linkgrid">
        ${linkCard("https://openrouter.ai/settings/credits", "Aggiungi credito", "openrouter.ai/settings/credits")}
      </div>
      <p class="small">I crediti non usati sono rimborsabili solo entro 24 ore dall'acquisto; la commissione non viene rimborsata. Puoi controllare la spesa in ogni momento dalla pagina Activity.</p>

      <h3>3. Crea la chiave API</h3>
      <p>Apri la pagina <b>Keys</b>, premi <b>Create Key</b> e chiamala per esempio «Le Scienze». Se te lo propone, imposta un limite di spesa per quella chiave. Copia subito la chiave: OpenRouter la mostra una sola volta. Inizia con <code class="inline">sk-or-v1-</code>.</p>
      <div class="linkgrid">
        ${linkCard("https://openrouter.ai/keys", "Crea la chiave API", "openrouter.ai/keys")}
      </div>
      ${box("warn", "La chiave è una password", "Non incollarla in chat, email o screenshot e non pubblicarla. Se pensi che sia stata esposta, revocala dalla pagina Keys e creane una nuova: il server smetterà subito di usarla.")}

      <h3>4. Incolla la chiave nel server</h3>
      <p>Apri la pagina <b>AI</b> del tuo server: è la voce <em>AI</em> nel menu in alto, oppure apri direttamente uno di questi indirizzi.</p>
      ${cmd("http://localhost:4557/#/ai\nhttps://IP-DEL-SERVER:4559/#/ai")}
      <p>Nella scheda <b>Rilettura AI</b> trovi il campo <em>Inserisci la chiave OpenRouter</em>: incolla la chiave e premi <b>Verifica e salva</b>. Il server la verifica con OpenRouter, mostra il credito disponibile e la salva nel file <code class="inline">llm.key</code> sul server, con permessi leggibili solo dal servizio. La chiave vale subito, senza riavviare, e non viene mai mostrata né scritta nei log.</p>
      ${box("ok", "Cosa deve apparire", `Il pallino verde e la scritta <b>Pronta</b>, la chiave mascherata (per esempio <code class="inline">sk-or-v1-…a1b2</code>) e una riga tipo <b>Credito OpenRouter: usato 0,00 $ di 10,00 $</b>. Se compare un errore rosso, la chiave non è valida o non ha credito: controlla di aver copiato tutto e di aver completato il passo 2.`)}
      <details>
        <summary>Inserimento manuale (per amministratori)</summary>
        <p>In alternativa puoi creare il file <code class="inline">llm.key</code> accanto al server. Il campo nella pagina AI serve proprio a evitare questo passaggio, ma è utile per un servizio systemd o per distribuire più istanze.</p>
        ${cmd("printf '%s' 'sk-or-v1-...' > llm.key\nchmod 600 llm.key")}
        <p class="small">Su Windows, con PowerShell: <code class="inline">Set-Content -Path llm.key -Value 'sk-or-v1-...' -NoNewline</code>. Se la chiave arriva da una variabile d'ambiente o da <code class="inline">llm.env</code>, la pagina la mostra come gestita dall'amministratore e non permette di sovrascriverla: modifica quel file e riavvia il server.</p>
      </details>
      <details>
        <summary>Sostituire o rimuovere la chiave</summary>
        <p>Dalla stessa pagina AI il campo diventa <b>Sostituisci la chiave</b>: incolla la nuova chiave e premi <b>Verifica e salva</b>. Oppure premi <b>Rimuovi la chiave</b>: la rilettura AI si disattiva subito, mentre il resto del server continua a funzionare. La chiave si può anche revocare dal sito OpenRouter: da quel momento ogni richiesta viene rifiutata.</p>
      </details>

      <h3>5. Fai la prima rilettura</h3>
      <p>Apri un articolo e premi <b>Rilettura AI</b>. Prima di partire vedi la stima con i modelli, la ricerca web, le figure e il totale; puoi escludere l'aggiornamento web o le figure per spendere meno. Conferma e attendi: a fine lavoro il pulsante <b>Costo effettivo</b> mostra quanto hai speso davvero.</p>
      <p>Un articolo lungo con tre figure costa in genere <b>pochi centesimi di dollaro</b>; la stima esatta compare sempre prima di ogni elaborazione. Gli articoli già riletti restano nella sezione <b>«Altri articoli già tradotti»</b> e riaprirli non costa nulla.</p>

      <h3>6. Controlla la spesa</h3>
      <div class="linkgrid">
        ${linkCard("https://openrouter.ai/activity", "Attività e spese", "openrouter.ai/activity")}
        ${linkCard("https://openrouter.ai/models", "Modelli e prezzi", "openrouter.ai/models")}
        ${linkCard("https://openrouter.ai/settings/credits", "Credito residuo", "openrouter.ai/settings/credits")}
        ${linkCard("https://openrouter.ai/docs", "Documentazione OpenRouter", "openrouter.ai/docs")}
      </div>
      <p class="small">Se non vuoi più usare l'AI, rimuovi la chiave dalla pagina AI: il server torna al percorso gratuito e nessun testo viene inviato all'esterno.</p>`;
  }

  function renderHelp() {
    return `
      <div class="step-kicker">Passo 9 di ${STEPS.length}</div>
      <h2>Se qualcosa non funziona</h2>
      <p class="intro">Quasi tutti i problemi dipendono dalla cartella sbagliata, da un file mancante o da un programma di supporto non installato. Ecco i casi più comuni.</p>

      <details><summary>“comando non trovato” o “non è riconosciuto”</summary>
        <p>Sei nella cartella sbagliata. Apri il terminale <em>dentro</em> la cartella che contiene <code class="inline">prepara-archivio</code> e <code class="inline">lescienze</code>. Su Windows i comandi iniziano con <code class="inline">.\\</code>; su macOS/Linux con <code class="inline">./</code>.</p>
      </details>
      <details><summary>“innoextract non trovato”</summary>
        <p>Su Windows e Linux Intel/AMD è incluso nel pacchetto: controlla di aver estratto tutto lo ZIP. Su macOS: <code class="inline">brew install innoextract</code>. Su Raspberry Pi/Linux ARM64: <code class="inline">sudo apt install innoextract</code>. In alternativa puoi usare la cartella <code class="inline">app</code> già estratta con <code class="inline">--app-dir</code>, come spiega il capitolo 8 della guida.</p>
      </details>
      <details><summary>“Manca data/library.db”</summary>
        <p>Devi prima eseguire il passo 5 (<code class="inline">prepara-archivio</code>). Controlla anche di essere nella cartella giusta: il database viene creato in <code class="inline">data/library.db</code> rispetto alla cartella corrente.</p>
      </details>
      <details><summary>L'ISO non viene creata: “file già esistente”</summary>
        <p>Aggiungi <code class="inline">-forza</code> al comando <code class="inline">unifica-iso</code> per sovrascrivere il file precedente.</p>
      </details>
      <details><summary>I PDF rispondono 404</summary>
        <p>Il server non trova <code class="inline">LESCIENZE_COMPLETO.iso</code>. Verifica che il file sia nella stessa cartella del launcher e che si chiami esattamente così. Poi ferma e riavvia il server.</p>
      </details>
      <details><summary>La porta 4557 è occupata</summary>
        <p>Chiudi l'altro programma o cambia porta: <code class="inline">PORT=4558 ./${esc(p() ? p().launcher : "avvia.sh")}</code> su macOS/Linux; su Windows <code class="inline">$env:PORT=4558</code> e poi <code class="inline">.\\avvia.bat</code>.</p>
      </details>
      <details><summary>Il telefono non si connette</summary>
        <p>Usa l'indirizzo IP del computer, non <code class="inline">localhost</code>. Verifica che telefono e computer siano sulla stessa Wi‑Fi (non una rete ospiti) e che il firewall del computer consenta le connessioni in ingresso sulla porta 4557.</p>
      </details>
      <details><summary>Chrome chiede “Mantieni” a ogni download</summary>
        <p>È il comportamento dei siti HTTP. Attiva HTTPS come nel passo 8: dopo l'installazione della CA i download partono senza conferme.</p>
      </details>
      <details><summary>La chiave OpenRouter viene rifiutata</summary>
        <p>Controlla di aver copiato tutta la chiave (inizia con <code class="inline">sk-or-v1-</code>, senza spazi) e che sia ancora attiva nella pagina <a href="https://openrouter.ai/keys" target="_blank" rel="noopener">Keys</a>. Se l'hai revocata, creane una nuova e inseriscila dalla pagina AI del server.</p>
      </details>
      <details><summary>“Credito insufficiente” o errore 402</summary>
        <p>Il credito OpenRouter è finito. Aggiungi credito dalla pagina <a href="https://openrouter.ai/settings/credits" target="_blank" rel="noopener">Credits</a>; il server riprende a funzionare senza riavvio. La rilettura AI resta spenta finché non la avvii di nuovo.</p>
      </details>
      <details><summary>Il campo della chiave non è modificabile</summary>
        <p>La chiave arriva da una variabile d'ambiente o da <code class="inline">llm.env</code>, quindi è gestita dall'amministratore. Modifica quel file e riavvia il server; in alternativa rimuovi la variabile e usa la pagina AI.</p>
      </details>
      <details><summary>La pagina AI dice «Non pronta»</summary>
        <p>Manca la chiave oppure il server non ha un modello AI configurato. Inserisci la chiave dalla pagina AI; se il messaggio resta, controlla che il server sia stato avviato con i modelli previsti (nel pacchetto è già così).</p>
      </details>
      <details><summary>Spazio insufficiente</summary>
        <p>Servono circa 10 GB liberi oltre alle due ISO: database (246 MB), copertine (8 MB) e ISO finale (8,5 GB). Libera spazio e riprova; se l'ISO è incompleta, cancellala e rilancia con <code class="inline">-forza</code>.</p>
      </details>

      <h3>Checklist finale</h3>
      <ul class="checklist">
        <li>La cartella contiene <code class="inline">data/library.db</code>.</li>
        <li>La cartella contiene <code class="inline">copertine/</code> con 501 file.</li>
        <li>La cartella contiene <code class="inline">LESCIENZE_COMPLETO.iso</code> (circa 8,5 GB).</li>
        <li>Il browser apre <code class="inline">http://localhost:4557</code>.</li>
        <li>I due PDF di prova (<code class="inline">/pdf/677</code> e <code class="inline">/pdf/4224</code>) si aprono.</li>
        <li>Da tablet o telefono funziona con l'indirizzo IP del server.</li>
        <li>Se hai attivato l'AI, la pagina AI mostra <b>Pronta</b> e il credito residuo.</li>
      </ul>

      <div class="box"><b>Documentazione completa</b>
        <p style="margin-bottom:6px">Se il problema non è qui, consulta:</p>
        ${ul([
          `<a href="${REPO}/blob/main/PROBLEMI.md">PROBLEMI.md</a> — errori comuni e soluzioni;`,
          `<a href="${REPO}/blob/main/GUIDA-COMPLETA.md">GUIDA-COMPLETA.md</a> — procedura dettagliata per Windows, macOS e Linux;`,
          `<a href="${REPO}/blob/main/TECNICA.md">TECNICA.md</a> — come funzionano gli strumenti e il formato ISO.`
        ])}
      </div>
      <p class="small">Puoi ricominciare dalla scelta del computer con il pulsante qui sotto. I file già creati restano dove sono.</p>`;
  }

  function renderProgress() {
    progress.innerHTML = STEPS.map((s, i) => {
      const cls = i === state.step ? "on" : (i < state.step ? "done" : "");
      return `<button type="button" class="${cls}" data-step="${i}" title="${esc(s.title)}" aria-label="Passo ${i + 1}: ${esc(s.title)}"></button>`;
    }).join("");
    progress.querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        const target = Number(b.dataset.step);
        state.step = (target > 1 && !state.platform) ? 1 : target;
        render();
      });
    });
  }

  function renderNav() {
    backBtn.disabled = state.step === 0;
    nextBtn.disabled = state.step === 1 && !state.platform;
    nextBtn.textContent = state.step === STEPS.length - 1 ? "Torna all'inizio ↺" : "Avanti →";
  }

  function bindCopy() {
    host.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const code = btn.parentElement.querySelector("code").textContent;
        try {
          await navigator.clipboard.writeText(code);
          btn.textContent = "copiato";
          btn.classList.add("done");
          setTimeout(() => { btn.textContent = "copia"; btn.classList.remove("done"); }, 1600);
        } catch (e) {
          const range = document.createRange();
          range.selectNodeContents(btn.parentElement.querySelector("code"));
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          btn.textContent = "seleziona";
        }
      });
    });
  }

  function bindPlatforms() {
    host.querySelectorAll("[data-platform]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.platform = btn.dataset.platform;
        render();
      });
    });
  }

  function render() {
    const step = STEPS[state.step];
    host.innerHTML = step.render();
    renderProgress();
    renderNav();
    bindCopy();
    bindPlatforms();
    backBtn.onclick = () => {
      if (state.step > 0) { state.step--; render(); }
    };
    nextBtn.onclick = () => {
      if (state.step === STEPS.length - 1) {
        state.step = 0;
      } else if (state.step === 1 && !state.platform) {
        return;
      } else {
        state.step++;
      }
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  }

  render();
})();
