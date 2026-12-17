# Pixel Pet

Un gatto in pixel art che vive sul desktop di Windows: salta, cammina, corre dove gli dici, ti saluta con un fumetto e ogni tanto si stufa e graffia.

## Anteprima

<img src="docs/idle-animated.gif" width="128" alt="Miao!">

| Cammina | Salta | Graffia | Corre |
|:---:|:---:|:---:|:---:|
| <img src="docs/walk-animated.gif" width="128" alt="Il gatto cammina"> | <img src="docs/jump-animated.gif" width="128" alt="Il gatto salta"> | <img src="docs/attack-animated.gif" width="128" alt="Il gatto graffia"> | <img src="docs/run-animated.gif" width="128" alt="Il gatto corre"> |

| Coccole | Fammi parlare |
|:---:|:---:|
| <img src="docs/heart-animated.gif" width="144" alt="Il gatto riceve una carezza e compare un cuore"> | <img src="docs/bubble-animated.gif" width="155" alt="Il gatto parla"> |

## Installazione

Vai alla pagina delle [**Releases**](https://github.com/chiarabis/pixel-pet/releases/latest) e scegli uno dei due file:

| File | Per chi | Come si usa |
|----|----|----|
| `PixelPet-Setup-x.y.z.exe` | Chi vuole installarlo | Fai doppio clic: si installa da solo, senza permessi di amministratore e senza scelte da fare |
| `PixelPet-win32-x64-x.y.z.zip` | Chi lo vuole portatile | Estrai lo zip in una cartella qualsiasi e avvia `PixelPet.exe`, senza installare |

> [!NOTE]
> **Requisiti:** ![Windows](https://img.shields.io/badge/Windows-0078D6?style=flat&logo=windows&logoColor=white) 10 o 11, 64 bit. 

### "Windows ha protetto il PC"

Al primo avvio Windows può mostrare questo avviso blu (SmartScreen). Succede perché il programma non ha una firma digitale a pagamento, **non perché sia pericoloso**: il codice è tutto qui, leggibile da chiunque.

1. Clicca su **Ulteriori informazioni**.
2. Clicca su **Esegui comunque**.

> [!WARNING]
> Alcuni antivirus possono segnalare per errore un programma nuovo e poco diffuso: se succede, è un falso positivo.

## Interazione

Il pet compare in basso a destra dello schermo.

- **Passa il mouse sopra di lui:** compare un cuoricino. Se tieni il mouse fermo, un suggerimento dice "Miao!" oppure, con la modalità sveglia accesa, la prossima pausa (per esempio "Prossima pausa: 12:30 ☕").
- **Clicca:** salta in avanti.
- **Tieni premuto e trascina:** lo sposti dove vuoi sullo schermo.
- **Troppe coccole:** se lo clicchi tante volte di fila (6), o tieni il mouse fermo su di lui per qualche secondo senza cliccare, si stufa e graffia.
- **Lascialo in pace:** dopo 10 secondi senza che tu tocchi il mouse su di lui, attraversa lo schermo camminando. Ogni tanto si ferma a un bordo a graffiare. Se ci passi sopra con il mouse si ferma, e riparte dopo qualche secondo.
- **Tasto destro:** apre il menu.
  - **Giochiamo:** clicca un punto qualsiasi dello schermo e il pet ci corre. `Esc` annulla.
  - **Fammi parlare:** scrivi una frase di al massimo 6 parole e il pet la ripete in un fumetto ogni 10 secondi. Passando il mouse sul fumetto compare una **✖️** per toglierlo.
  - **Modalità sveglia:** apre una finestra dove accendere o spegnere la sveglia (con l'interruttore **ON/OFF**) e aggiungere, cambiare o togliere gli orari delle pause. Nel menu la voce ha la **✔️** quando la sveglia è accesa. Agli orari scelti il pet salta senza fermarsi e mostra un fumetto ("Coffee break ☕", "Cig break 🚬", "Lunch break 🍝" o un testo scritto da te, a seconda del tipo scelto per ogni orario), finché non lo clicchi (o clicchi la **✖️** del fumetto), per al massimo 30 secondi: poi torna normale da solo. Gli orari valgono ogni giorno, finché la sveglia è accesa. Se il PC era spento o in sospensione, la pausa parte comunque se l'orario è passato da meno di 15 minuti.
  - **Sempre in primo piano:** se è **✔️** la finestra del pet resta in primo piano.
  - **Offri un caffè ☕:** apre nel browser la pagina [Ko-fi](https://ko-fi.com/chiarabis) dell'autrice. È facoltativo.
  - **Crediti:** chi ha disegnato gli sprite.
  - **Esci:** chiude Pixel Pet.

## Come disinstallare

- **Installato con il Setup:** Impostazioni → App → App installate → PixelPet → Disinstalla.
- **Versione portatile:** chiudi il pet dal menu (tasto destro → Esci) ed elimina la cartella.

## Privacy

Pixel Pet non raccoglie né invia nessun dato e non si collega a internet. Gli unici link sono quelli nella finestra dei crediti e la voce del caffè nel menu, che si aprono nel browser solo se li clicchi.

## Per sviluppatori

Il progetto usa Electron, React e Vite, ed è impacchettato con [Electron Forge](https://www.electronforge.io/).

![Electron.js](https://img.shields.io/badge/Electron-%23191970.svg?style=for-the-badge&logo=Electron&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)

```bash
npm install
npm run dev
```

Per creare installer e zip (in `out/make/`):

```bash
npm run make
```

> Se il percorso della cartella del progetto contiene caratteri speciali (per esempio un'emoji), la creazione dell'installer Windows fallisce: gli strumenti di Squirrel non li leggono. In quel caso usa `npm run make:win`, che costruisce da una copia temporanea in un percorso semplice e riporta i file in `out/make/`.

Struttura di `electron/`:
  - `main.js`: avvio dell'app e finestra del pet.
  - `menu.js`: menu del tasto destro.
  - `preload.cjs`: ponte tra la finestra del pet e il processo principale.
  - `settings.js`: impostazioni salvate (per esempio "Sempre in primo piano" e gli orari della sveglia).
  - `log.js`: registro in `%APPDATA%\Pixel Pet\logs\pixel-pet.log`, utile per capire cosa non va.
  - `shared.js`: stato condiviso tra i vari moduli.
  - `movement/`: trascinamento, salto, camminata, corsa.
  - `play/`: "Giochiamo".
  - `bubble/`: "Fammi parlare".
  - `alarm/`: modalità sveglia (orari, pausa e finestra per sceglierli).
  - `credits/`: finestra dei Crediti.
  - `fonts/`: font VT323, con la sua licenza.

## Crediti e licenze

**Gatto grigio** (sprite): *Gray cat asset pack* di Krystsina Staselovich, [OpenGameArt](https://opengameart.org/content/gray-cat-asset-pack), licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Gli sprite sono ingranditi e a volte specchiati.

Il dettaglio è in [CREDITS.md](CREDITS.md) e nel menu **Crediti** dell'app.

Il **codice** di Pixel Pet è sotto [licenza MIT](LICENSE). 
Gli **sprite** restano soggetti alle licenze dei rispettivi autori e non sono coperti dalla licenza MIT. Pixel Pet non è approvato né sostenuto dagli autori degli sprite.

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/chiarabis)

---

![Releases](https://img.shields.io/github/v/release/chiarabis/pixel-pet)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
