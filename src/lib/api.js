import { auth } from "./firebase";

const clean = (url) => (url || "").trim().replace(/\/+$/, "");
const PRIMARY = clean(import.meta.env.VITE_API_URL); // Vercel
const BACKUP = clean(import.meta.env.VITE_API_URL_BACKUP); // Render (optional)
export const API_URL = PRIMARY;

const PRIMARY_TIMEOUT = 8000; // backup thakle Vercel-ke etokkhon-i time
const BACKUP_TIMEOUT = 60000; // Render free ghumiye thakle jagte ~50s lage
const COOLDOWN = 5 * 60000; // Vercel fail korle 5 minute Render diye cholbe, tarpor abar Vercel
const KEY = "kb-primary-down";

// page reload-eo mone rakhe (mobile data-te Vercel ashole pouchay na, protibar 8s wait korar dorkar nei)
let primaryDownUntil = (() => {
    try {
        return Number(localStorage.getItem(KEY)) || 0;
    } catch {
        return 0;
    }
})();
const setDown = (until) => {
    primaryDownUntil = until;
    try {
        until ? localStorage.setItem(KEY, String(until)) : localStorage.removeItem(KEY);
    } catch {
        /* storage nai, memory-te thakbe */
    }
};

// Vercel -> Render. Vercel-er kono somossha thakle ager chesta thamiye sorasori Render
const order = () => {
    if (!BACKUP) return [PRIMARY];
    return Date.now() < primaryDownUntil ? [BACKUP, PRIMARY] : [PRIMARY, BACKUP];
};

// error holei onno server-e jawa jay na: 4xx (bhul input/login) onno server-eo same hobe
// POST (duplicate hote pare) shudhu gateway error-e (server-e pouchayni), baki 5xx-e na
const failoverStatus = (status, safe) => (safe ? status >= 500 : [502, 503, 504].includes(status));

async function attempt(base, path, init, timeout) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    try {
        return { res: await fetch(`${base}/api${path}`, { ...init, signal: ctrl.signal }) };
    } catch (err) {
        return { failed: true, timedOut: ctrl.signal.aborted };
    } finally {
        clearTimeout(timer);
    }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const WAKE_MS = 70000; // Render ghumiye thakle jagte etokkhon dhore abar chesta

// Render jagar somoy 503 ba CORS-chhara response dey (browser-e "network error"); tai backup-e dhoirjo dhore abar chesta
async function tryBase(base, path, init, timeout, patient, safe) {
    const deadline = Date.now() + (patient ? WAKE_MS : 0);
    for (;;) {
        const out = await attempt(base, path, init, patient ? 20000 : timeout);
        const retriable = out.failed ? !(out.timedOut && !safe) : [502, 503, 504].includes(out.res.status);
        if (!patient || !retriable || Date.now() + 3000 > deadline) return out;
        await wait(3000);
    }
}

async function request(path, { method = "GET", body } = {}) {
    const token = await auth.currentUser?.getIdToken();
    const init = {
        method,
        headers: { Authorization: `Bearer ${token}`, ...(body && { "Content-Type": "application/json" }) },
        body: body && JSON.stringify(body),
    };
    // timeout holei duplicate hote pare: GET/PUT/DELETE ar clientId-wala message nirapode abar pathano jay
    const safeToRepeat = method !== "POST" || Boolean(body?.clientId);
    const bases = order();
    let last = null;

    for (let i = 0; i < bases.length; i++) {
        const base = bases[i];
        const hasNext = i < bases.length - 1;
        const timeout = BACKUP && base === PRIMARY ? PRIMARY_TIMEOUT : BACKUP ? BACKUP_TIMEOUT : 60000;
        const out = await tryBase(base, path, init, hasNext && safeToRepeat ? timeout : Math.max(timeout, 30000), Boolean(BACKUP) && base === BACKUP, safeToRepeat);

        if (out.res && !failoverStatus(out.res.status, safeToRepeat)) {
            if (base === BACKUP && bases[0] === PRIMARY) setDown(Date.now() + COOLDOWN);
            else if (base === PRIMARY && primaryDownUntil) setDown(0); // Vercel abar thik
            return out.res;
        }
        if (base === PRIMARY && BACKUP) setDown(Date.now() + COOLDOWN);
        last = out;
        // timeout hole ar repeat nirapod na hole (jemon group toiri) onno server-e pathai na
        if (out.timedOut && !safeToRepeat) break;
        if (out.res) console.warn(`${base} ${out.res.status}, onno server try korchi`);
    }
    if (last?.res) return last.res; // duita-i 5xx: tar message-i dekhai
    throw new Error("network");
}

export async function apiBlob(path) {
    const res = await request(path);
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || "unknown");
    return res.blob();
}

// GET shamoyik error hole ekbar abar chesta kore (POST na, jate duplicate na hoy)
export async function api(path, options = {}) {
    try {
        return await call(path, options);
    } catch (err) {
        const retry = (options.method || "GET") === "GET" && (err.message === "network" || err.message === "server_error");
        if (!retry) throw err;
        await wait(800);
        return call(path, options);
    }
}

async function call(path, options) {
    const res = await request(path, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || (res.status >= 500 ? "server_error" : "unknown"));
    return data;
}
