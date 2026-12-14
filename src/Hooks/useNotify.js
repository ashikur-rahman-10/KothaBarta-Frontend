import { useEffect, useRef } from "react";
import { useLang } from "../i18n/LanguageProvider";
import { chatInfo, previewText } from "../lib/format";
import { canNotify, showNotification } from "../lib/notify";

// tab-e unread count, ar notun message-er browser popup
const useNotify = (conversations, myId, activeId, onOpen) => {
    const previous = useRef(null);
    const lang = useLang();
    const openRef = useRef(onOpen);
    openRef.current = onOpen;

    // notification-e click korle sei chat khola (service worker pathay)
    useEffect(() => {
        const onMessage = (e) => e.data?.type === "open-chat" && e.data.id && openRef.current?.(e.data.id);
        navigator.serviceWorker?.addEventListener("message", onMessage);
        return () => navigator.serviceWorker?.removeEventListener("message", onMessage);
    }, []);

    useEffect(() => {
        const total = conversations.filter((c) => !c.hidden && !c.archived).reduce((n, c) => n + c.unread, 0);
        const name = lang.t("appName");
        document.title = total ? `(${lang.num(total)}) ${name}` : name;

        const before = previous.current;
        if (before && canNotify()) {
            // tab pichone, ba onno window-e, ba onno chat khola thakle
            const away = document.hidden || !document.hasFocus();
            conversations
                .filter((c) => !c.hidden && !c.archived && c.unread > (before.get(c._id) || 0))
                .filter((c) => away || c._id !== activeId)
                .forEach((c) => {
                    const title = chatInfo(c, myId, lang).name;
                    showNotification({ title, body: previewText(c, lang), tag: c._id, id: c._id }, openRef.current).catch((err) =>
                        console.warn("notification failed:", err)
                    );
                });
        }
        if (conversations.length) previous.current = new Map(conversations.map((c) => [c._id, c.unread]));
    }, [conversations, myId, lang, activeId]);
};

export default useNotify;
