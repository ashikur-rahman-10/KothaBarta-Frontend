import { doc, onSnapshot } from "firebase/firestore";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { db } from "../lib/firebase";
import { stable } from "../lib/stable";

const POLL_FAST = 5000; // signal kaj na korle
const POLL_SLOW = 30000; // signal kaj korle, ba tab pichone thakle
const PAGE = 30;
const KEEP_THREADS = 8; // memory-te koyta chat-er message mone rakha hobe

const byId = (a, b) => (a._id < b._id ? -1 : a._id > b._id ? 1 : 0);
const mergeInto = (list, msg) => (list.some((m) => m._id === msg._id) ? list : [...list, msg].sort(byId));

const useChat = (uid) => {
    const [conversations, setConversations] = useState([]);
    const [loaded, setLoaded] = useState(false);
    const [social, setSocial] = useState({ friends: [], incoming: [], outgoing: [], blocked: [] });
    const [activeId, setActiveId] = useState(null);
    const [thread, setThread] = useState({ id: null, messages: [], hasMore: false });
    const [pending, setPending] = useState([]); // pathano hocche, server-e ekhono jayni
    const [limit, setLimit] = useState(PAGE);
    const [error, setError] = useState("");
    const [tick, setTick] = useState(0);
    const seq = useRef({ list: 0, social: 0, thread: 0 });
    const cache = useRef(new Map()); // chat id -> { messages, hasMore }; chat bodlale sathe sathe dekhano
    const signalOk = useRef(false);

    const refresh = useCallback(() => setTick((t) => t + 1), []);

    // 1) Firestore signal: sathe sathe update
    useEffect(() => {
        let first = true;
        return onSnapshot(
            doc(db, "signals", uid),
            () => {
                if (!first) signalOk.current = true; // ashol change eshe pouchacche
                first = false;
                refresh();
            },
            (err) => {
                signalOk.current = false;
                console.warn("Firestore signal off, polling cholbe:", err.message);
            }
        );
    }, [uid, refresh]);

    // 2) backup: signal atke gele-o (ad blocker, rules) koyek second por por check
    useEffect(() => {
        let timer;
        const loop = () => {
            timer = setTimeout(
                () => {
                    refresh();
                    loop();
                },
                document.hidden || signalOk.current ? POLL_SLOW : POLL_FAST
            );
        };
        const onVisible = () => {
            clearTimeout(timer);
            if (!document.hidden) refresh();
            loop();
        };
        loop();
        document.addEventListener("visibilitychange", onVisible);
        return () => {
            clearTimeout(timer);
            document.removeEventListener("visibilitychange", onVisible);
        };
    }, [refresh]);

    // dheere asha purono response jeno notun data-r upor na boshe
    const load = useCallback(async (key, path, apply) => {
        const id = ++seq.current[key];
        try {
            const data = await api(path);
            if (id >= (seq.current[`${key}Done`] || 0)) {
                seq.current[`${key}Done`] = id;
                apply(data);
            }
        } catch (err) {
            // shamoyik server/network somossha (polling-e) user-ke dekhai na, porer bar-e thik hoye jay
            const quiet = err.message === "server_error" || err.message === "network";
            if (!quiet && id === seq.current[key]) setError(err.message);
            else if (quiet) console.warn("background refresh failed:", err.message);
        }
    }, []);

    useEffect(() => {
        load("list", "/conversations", (data) => {
            setConversations((prev) => stable(prev, data));
            setLoaded(true);
        });
        load("social", "/friends", (data) =>
            setSocial((prev) => {
                const next = {
                    friends: stable(prev.friends, data.friends),
                    incoming: stable(prev.incoming, data.incoming),
                    outgoing: stable(prev.outgoing, data.outgoing),
                    blocked: stable(prev.blocked, data.blocked),
                };
                return Object.keys(next).every((k) => next[k] === prev[k]) ? prev : next;
            })
        );
    }, [tick, load]);

    const remember = (id, entry) => {
        cache.current.delete(id);
        cache.current.set(id, entry);
        if (cache.current.size > KEEP_THREADS) cache.current.delete(cache.current.keys().next().value);
    };

    useEffect(() => {
        if (!activeId) return;
        const id = activeId;
        load("thread", `/conversations/${id}/messages?limit=${limit}`, (data) => {
            const before = cache.current.get(id)?.messages ?? [];
            const entry = { messages: stable(before, data.messages), hasMore: data.hasMore };
            remember(id, entry);
            setThread((prev) => (prev.id === id && prev.messages === entry.messages && prev.hasMore === entry.hasMore ? prev : { id, ...entry }));
        });
    }, [activeId, limit, tick, load]);

    // "typing..." jeno atke na thake
    useEffect(() => {
        if (!conversations.some((c) => c.typing.length)) return;
        const timer = setTimeout(refresh, 6500);
        return () => clearTimeout(timer);
    }, [conversations, refresh]);

    const open = (id) => {
        if (id === activeId) return;
        seq.current.threadDone = ++seq.current.thread; // ager chat-er response bad
        setLimit(PAGE);
        const cached = id && cache.current.get(id);
        setThread(cached ? { id, ...cached } : { id: null, messages: [], hasMore: false });
        setActiveId(id);
    };

    // kono action chalao, error dekhao, tarpor data refresh
    const act = async (path, options) => {
        try {
            const data = await api(path, options);
            refresh();
            return data;
        } catch (err) {
            setError(err.message);
            return null;
        }
    };

    // pathano message server-er uttor pele sathe sathe list-e boshano
    const addMessage = (msg) => {
        if (!msg?.conversation) return;
        const id = msg.conversation;
        const entry = cache.current.get(id);
        if (entry) remember(id, { ...entry, messages: mergeInto(entry.messages, msg) });
        setThread((prev) => (prev.id === id ? { ...prev, messages: mergeInto(prev.messages, msg) } : prev));
    };

    const addPending = (item) => setPending((list) => [...list, item]);
    const settle = (item, saved) => {
        if (saved) addMessage(saved);
        setPending((list) => list.filter((p) => p._id !== item._id));
        refresh();
    };

    const current = thread.id === activeId;

    return {
        conversations,
        loaded,
        social,
        activeId,
        open,
        messages: current ? thread.messages : [],
        threadLoading: Boolean(activeId) && !current,
        hasMore: current && thread.hasMore,
        pending: pending.filter((p) => p.conversation === activeId),
        addPending,
        settle,
        loadOlder: () => setLimit((n) => Math.min(n + PAGE, 500)),
        error,
        setError,
        refresh,
        act,
    };
};

export default useChat;
