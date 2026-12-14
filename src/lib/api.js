import { auth } from "./firebase";

export const API_URL = import.meta.env.VITE_API_URL;

export async function apiBlob(path) {
    const token = await auth.currentUser?.getIdToken();
    const res = await fetch(`${API_URL}/api${path}`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => {
        throw new Error("network");
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || "unknown");
    return res.blob();
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Vercel cold start ba shamoyik error hole GET ekbar abar chesta kore (POST na, jate duplicate na hoy)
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

async function call(path, { method = "GET", body } = {}) {
    const token = await auth.currentUser?.getIdToken();
    const res = await fetch(`${API_URL}/api${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(body && { "Content-Type": "application/json" }),
        },
        body: body && JSON.stringify(body),
    }).catch(() => {
        throw new Error("network");
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "unknown");
    return data;
}
