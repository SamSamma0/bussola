# Bussola

**Il cruscotto local-first per gestire un portfolio di app.**

Bussola tiene in un solo posto ciò che altrimenti resta in testa: portfolio, idee, scadenze, decisioni, rischi e rito settimanale. Nessun account, nessun backend, nessun analytics. I dati restano nel browser e si esportano con un backup JSON.

Live: <https://samsamma0.github.io/bussola/>

---

## Cosa risolve

Il collo di bottiglia non è costruire: con l’AI il costo di realizzazione è crollato. Il collo di bottiglia è **distribuzione, retention, fiducia e compliance**.

Bussola serve a:

- scegliere **una sola cosa** su cui lavorare;
- tenere il portfolio **3 + 1** sotto controllo;
- non dimenticare scadenze fiscali, legali, store e backup;
- registrare le decisioni prima che diventino dubbi;
- vedere i rischi prima che diventino problemi;
- fare un **rito settimanale** da 30 minuti.

> Rete per esplorare, arpione per vincere.

---

## Funzioni

### Oggi
Dashboard con nord a 12 mesi, focus attuale, top 3 della settimana, prossime scadenze, inbox di cattura rapida, stato portfolio, decisioni in attesa e rischi più alti.

### Portfolio
CRUD delle app con fase, score, ore, costo, utenti, D7, D30, conversione, ricavi, prossima azione, prossima revisione e kill criteria. Filtri per fase e ricerca.

### Idee
Scorecard 1–5 su sei criteri: domanda, differenziazione, tempo di MVP, monetizzazione, rischio legale e canale. Totale su 30. Soglia consigliata: **24/30**. Un’idea può essere promossa ad app.

### Scadenze
Compliance con categorie, app collegata, data, stato, note e ricorrenze (settimanale, mensile, trimestrale, annuale). Quando completi una ricorrenza, Bussola crea la prossima occorrenza.

### Rito
Revisione settimanale con:
- cosa ha funzionato e cosa ha bloccato;
- aggiornamento metriche per ogni app;
- focus della prossima settimana;
- top 3;
- note;
- storico delle revisioni.

### Decisioni
Registro con contesto, opzioni, scelta, motivazione e data di revisione.

### Rischi
Probabilità × impatto, matrice 5×5, mitigazione, stato e collegamento all’app.

### Impostazioni
Profilo, focus, ore, budget, P.IVA, canale, tema, export JSON, export Markdown, import JSON, reset dati demo, svuotamento completo e installazione PWA.

---

## Stack

- HTML, CSS e JavaScript vanilla.
- Nessuna build, nessuna dipendenza runtime.
- `localStorage` con chiave `bussola.v1`.
- Font self-hosted: Fraunces e Inter (OFL).
- Service worker con cache versionata (`bussola-v12`).
- Manifest PWA installabile.
- Server statico locale in Node per test e deploy.
- Lighthouse: Accessibilità 100, Best Practices 100, SEO 100.

---

## Avvio locale

```powershell
cd C:\Users\Marco\bussola
npm start
```

Apri <http://127.0.0.1:4174>.

Controllo sintassi:

```powershell
npm run check
```

---

## Dati e backup

I dati sono in `localStorage`, nel browser che stai usando. Non vengono inviati da nessuna parte.

- **Export JSON**: backup completo, reimportabile.
- **Export Markdown**: riepilogo leggibile del portfolio, delle scadenze e delle revisioni.
- **Import JSON**: sostituisce i dati attuali dopo conferma.

Il backup è una scadenza ricorrente dentro Bussola. Fallo ogni venerdì, prima del rito.

> Il localStorage non è un backup. Esporta.

---

## Deploy su GitHub Pages

Il progetto è pensato per essere pubblicato dalla root del repository.

```powershell
cd C:\Users\Marco\bussola
git init -b main
git add .
git commit -m "Bussola: Studio OS local-first"
git remote add origin https://github.com/SamSamma0/bussola.git
git push -u origin main
```

Poi:

1. GitHub → Settings → Pages.
2. Source: **Deploy from a branch**.
3. Branch: `main`, folder `/ (root)`.
4. Attendi la build e apri `https://samsamma0.github.io/bussola/`.

Il service worker usa percorsi relativi, quindi funziona anche nella sottocartella `/bussola/`.

---

## Struttura

```
bussola/
├─ index.html
├─ styles.css
├─ fonts.css
├─ app.js
├─ manifest.webmanifest
├─ sw.js
├─ serve.mjs
├─ package.json
├─ robots.txt
├─ sitemap.xml
├─ fonts/
│  ├─ fraunces-latin-normal.woff2
│  ├─ fraunces-latin-italic.woff2
│  ├─ inter-latin.woff2
│  └─ LICENSE-OFL.txt
└─ icons/
   ├─ favicon.svg
   ├─ icon-180.png
   ├─ icon-192.png
   ├─ icon-512.png
   └─ icon-512-maskable.png
```

---

## Regole di igiene

- Massimo **1 app in build** e **2 in validazione**.
- Ogni app ha una **prossima azione** scritta.
- Ogni app ha un **kill criteria** deciso prima di iniziare.
- Nessun paywall senza compliance aggiornata.
- Nessuna nuova feature se l’app non ha 100 utenti reali.
- Una cosa ferma ogni mese.
- Il backup è una scadenza, non un’intenzione.

---

## Nota

Bussola non è un consulente fiscale o legale. Le scadenze sono un promemoria operativo, non una consulenza professionale. Prima di incassare, parla con un commercialista.
