import { BrowserWindow, ipcMain, screen } from "electron";
import path from "node:path";
import {
    WINDOW_SIZE,
    getPetWindow,
    getSpriteLayout,
    setSpriteLayout,
    sendPlayEvent,
    isAlwaysOnTop,
    onAlwaysOnTopChange,
} from "../shared.js";
import { haltPet } from "../movement/halt.js";


// La frase ricompare ogni GREETING_INTERVAL ms per GREETING_VISIBLE ms; la X del fumetto la toglie.
const GREETING_MAX_WORDS = 6;
const GREETING_INTERVAL = 10000;
const GREETING_VISIBLE = 4000;
const GREETING_LEAVE_DELAY = 1500;
const BUBBLE_LIFT = 0;
const BUBBLE_SHIFT_X = 20;

// Dove sta la "testa" nello sprite idle (frame 32x32): la punta del fumetto va tra le due orecchie
const SPRITE_FRAME = 32;
const EARS_CENTER_X = 19.5;
const EARS_DIP_Y = 3;

let bubbleWin = null;
let bubbleReady = false;
let bubbleSize = { width: 240, height: 90 };
let bubbleTailX = null;
let pendingMode = null;
let pendingShow = null;
let isBubbleInput = false;
let greeting = null;

// Pausa della sveglia: il fumetto resta finché la pausa non viene chiusa, e sta più in alto
// di quanto il gatto sale saltando (translate di jump-arc in style.css) per non coprirgli la testa.
const ALARM_LIFT = 32;
let alarmText = null;
let alarmCloseHandler = null;

function createBubbleWindow() {
    bubbleReady = false;

    bubbleWin = new BrowserWindow({
        ...bubbleSize,
        frame: false,
        transparent: true,
        backgroundColor: "#00000000",
        resizable: false,
        skipTaskbar: true,
        hasShadow: false,
        show: false,
        alwaysOnTop: isAlwaysOnTop(),
        webPreferences: {
            preload: path.join(import.meta.dirname, "bubble-preload.cjs"),
            contextIsolation: true,
            nodeIntegration: false,
            backgroundThrottling: false,
        },
    });

    bubbleWin.setAlwaysOnTop(isAlwaysOnTop(), "floating");
    bubbleWin.loadFile(path.join(import.meta.dirname, "bubble.html"));

    bubbleWin.webContents.once("did-finish-load", () => {
        bubbleReady = true;
        if (pendingMode) sendBubbleMode(pendingMode);
        pendingMode = null;
    });

    // cliccando altrove mentre si scrive, il fumetto di input si chiude
    bubbleWin.on("blur", () => {
        if (isBubbleInput) cancelBubbleInput();
    });

    bubbleWin.on("closed", () => {
        bubbleWin = null;
    });
}

function sendBubbleMode(data) {
    if (!bubbleWin || bubbleWin.isDestroyed()) createBubbleWindow();

    if (!bubbleReady) {
        pendingMode = data;
        return;
    }

    bubbleWin.webContents.send("bubble:mode", { ...data, maxWords: GREETING_MAX_WORDS });
}

function hideBubble() {
    pendingShow = null;
    if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.hide();
}

export function positionBubble() {
    const petWindow = getPetWindow();
    if (!bubbleWin || bubbleWin.isDestroyed() || !petWindow || petWindow.isDestroyed()) return;

    const pet = petWindow.getBounds();
    const { width, height } = bubbleSize;
    const area = screen.getDisplayMatching(pet).workArea;

    // posizione dello sprite nella finestra del pet, comunicata dal renderer (cambia con CSS e specchio)
    const { left, top, size, flipped, ears } = getSpriteLayout();
    const scale = size / SPRITE_FRAME;

    // punto tra le due orecchie, in pixel del frame: quello del gatto seduto, o quello che dice lo sprite
    // in uso (da sdraiato la testa sta più in basso e a destra). Specchiato, la colonna si riflette.
    const earsFrameX = ears?.x ?? EARS_CENTER_X;
    const earsFrameY = ears?.y ?? EARS_DIP_Y;
    const earsX = pet.x + left + (flipped ? SPRITE_FRAME - earsFrameX : earsFrameX) * scale;
    const earsY = pet.y + top + earsFrameY * scale;

    const petCenterX = pet.x + WINDOW_SIZE / 2;
    const x = Math.min(area.x + area.width - width, Math.max(area.x, Math.round(petCenterX - width / 2 - BUBBLE_SHIFT_X)));
    const y = Math.max(area.y, Math.round(earsY - height - (alarmText ? ALARM_LIFT : BUBBLE_LIFT)));

    bubbleWin.setBounds({ x, y, width, height });

    // la punta del fumetto punta alle orecchie anche quando il fumetto è spinto contro il bordo
    const tailX = Math.round(earsX - x);
    if (tailX !== bubbleTailX) {
        bubbleTailX = tailX;
        bubbleWin.webContents.send("bubble:tail", tailX);
    }
}

function stopGreeting() {
    if (!greeting) return;

    clearInterval(greeting.intervalTimer);
    clearTimeout(greeting.hideTimer);
    greeting = null;
}

function showGreeting() {
    // mentre si scrive una nuova frase, o c'è una pausa, quel fumetto ha la precedenza
    if (!greeting || isBubbleInput || alarmText) return;

    clearTimeout(greeting.hideTimer);
    greeting.hovered = false;
    greeting.hideTimer = setTimeout(hideGreeting, GREETING_VISIBLE);

    pendingShow = "inactive";
    sendBubbleMode({ mode: "show", text: greeting.text });
}

function hideGreeting() {
    // con il mouse sul fumetto resta, per poter premere la X
    if (!greeting || greeting.hovered || alarmText) return;

    hideBubble();
}

// Fumetto della pausa: resta finché non si chiama hideAlarmBubble. La X del fumetto chiude la pausa
// (lo decide chi si registra con onAlarmBubbleClose).
export function showAlarmBubble(text) {
    // se si stava scrivendo una frase, quel fumetto si chiude
    if (isBubbleInput) cancelBubbleInput();

    alarmText = text;
    bubbleTailX = null;
    pendingShow = "inactive";
    sendBubbleMode({ mode: "show", text });
}

export function hideAlarmBubble() {
    if (!alarmText) return;

    alarmText = null;
    hideBubble();
}

export function onAlarmBubbleClose(handler) {
    alarmCloseHandler = handler;
}

export function startGreeting(petWin) {
    isBubbleInput = true;

    // il pet resta fermo mentre si scrive (stesso evento usato da "Giochiamo")
    haltPet();
    sendPlayEvent(petWin, { type: "select" });

    pendingShow = "input";
    sendBubbleMode({ mode: "input", text: greeting?.text ?? "" });
}

function cancelBubbleInput() {
    const petWindow = getPetWindow();

    isBubbleInput = false;
    hideBubble();

    if (petWindow && !petWindow.isDestroyed()) sendPlayEvent(petWindow, { type: "cancel" });
}

export function registerBubble() {
    // il fumetto segue il pet: se il pet non sta più sopra le altre finestre, nemmeno lui
    onAlwaysOnTopChange((enabled) => {
        if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.setAlwaysOnTop(enabled, "floating");
    });

    // il renderer dice dove sta lo sprite nella finestra e se è specchiato
    ipcMain.on("pet:sprite-layout", (_event, layout) => {
        const { left, top, size, flipped, ears } = layout ?? {};
        if (![left, top, size].every(Number.isFinite) || size <= 0) return;

        // le orecchie sono facoltative: senza, valgono quelle del gatto seduto
        const validEars = ears && Number.isFinite(ears.x) && Number.isFinite(ears.y) ? { x: ears.x, y: ears.y } : null;

        setSpriteLayout({ left, top, size, flipped: Boolean(flipped), ears: validEars });
        bubbleTailX = null;
        positionBubble();
    });

    ipcMain.on("bubble:resize", (_event, size) => {
        const width = Math.ceil(Number(size?.width));
        const height = Math.ceil(Number(size?.height));
        if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return;

        bubbleSize = { width, height };
        bubbleTailX = null; // la misura è cambiata: la punta va riposizionata
        positionBubble();

        if (!bubbleWin || bubbleWin.isDestroyed()) return;

        if (pendingShow === "input") {
            bubbleWin.show();
            bubbleWin.focus();
        } else if (pendingShow === "inactive") {
            bubbleWin.showInactive();
            // tra le finestre "sempre in primo piano" conta l'ordine: senza questo, una finestra aperta
            // dopo l'ultima volta che si è visto il fumetto (e prima di questa) lo copre
            bubbleWin.moveTop();
        }
        pendingShow = null;
    });

    ipcMain.on("bubble:submit", (_event, text) => {
        if (typeof text !== "string") return;

        const words = text.trim().split(/\s+/).filter(Boolean).slice(0, GREETING_MAX_WORDS);
        if (words.length === 0) return;

        const petWindow = getPetWindow();

        isBubbleInput = false;
        stopGreeting();

        greeting = { text: words.join(" ").slice(0, 80), intervalTimer: null, hideTimer: null, hovered: false };
        greeting.intervalTimer = setInterval(showGreeting, GREETING_INTERVAL);

        // il pet torna libero e la frase compare subito
        if (petWindow && !petWindow.isDestroyed()) sendPlayEvent(petWindow, { type: "cancel" });
        showGreeting();
    });

    ipcMain.on("bubble:cancel", cancelBubbleInput);

    ipcMain.on("bubble:close", () => {
        // durante una pausa la X chiude la pausa, non la frase del saluto
        if (alarmText) {
            alarmCloseHandler?.();
            return;
        }

        stopGreeting();
        hideBubble();
    });

    ipcMain.on("bubble:hover", (_event, hovered) => {
        if (!greeting || isBubbleInput) return;

        greeting.hovered = Boolean(hovered);
        clearTimeout(greeting.hideTimer);

        if (!greeting.hovered) {
            greeting.hideTimer = setTimeout(hideGreeting, GREETING_LEAVE_DELAY);
        }
    });
}
