import React, { useEffect, useRef, useState } from "react";
import Icon from "../../Components/Icon";
import { useLang } from "../../i18n/LanguageProvider";
import { clock, dayLabel } from "../../lib/format";

// WhatsApp-er moto full-screen viewer: swipe/arrow, zoom, thumbnail, download
const ImageViewer = ({ items, start, onClose, onDownload }) => {
    const lang = useLang();
    const { t, num } = lang;
    const [index, setIndex] = useState(start);
    const [zoomed, setZoomed] = useState(false);
    const [full, setFull] = useState({}); // kon chobir full version load hoyeche
    const touch = useRef(null);
    const strip = useRef(null);
    const item = items[index];

    const go = (step) => {
        setZoomed(false);
        setIndex((i) => Math.min(items.length - 1, Math.max(0, i + step)));
    };

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") go(-1);
            if (e.key === "ArrowRight") go(1);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [items.length]);

    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "";
        };
    }, []);

    useEffect(() => {
        strip.current?.children[index]?.scrollIntoView?.({ inline: "center", block: "nearest" });
    }, [index]);

    // pashe-r duita chobi age theke load (swipe korle sathe sathe dekhay)
    useEffect(() => {
        [index - 1, index + 1].forEach((i) => {
            if (items[i]) new Image().src = items[i].url;
        });
    }, [index]);

    // chobi sheshe unsend/delete hole viewer bondho
    useEffect(() => {
        if (!item) onClose();
    }, [item]);
    if (!item) return null;

    const onTouchEnd = (e) => {
        const dx = e.changedTouches[0].clientX - touch.current;
        if (!zoomed && Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
    };

    const btn = "btn btn-ghost btn-circle btn-sm text-white hover:bg-white/20";

    return (
        <div data-viewer className="fixed inset-0 z-[1100] bg-black/95 text-white flex flex-col" role="dialog" aria-modal="true" aria-label={t("openImage")}>
            <header className="flex items-center gap-3 p-2 sm:px-4 pt-[max(0.5rem,env(safe-area-inset-top))]">
                <button type="button" onClick={onClose} className={btn} aria-label={t("close")}>
                    <Icon name="back" />
                </button>
                <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{item.sender}</p>
                    <p className="text-xs opacity-70 truncate">
                        {dayLabel(item.createdAt, lang)}, {clock(item.createdAt, lang)} · {t("imageOf", { n: index + 1, total: items.length })}
                    </p>
                </div>
                <button type="button" onClick={() => onDownload(item.message)} className={btn} aria-label={t("download")} title={t("download")}>
                    <Icon name="download" />
                </button>
                <button type="button" onClick={onClose} className={`${btn} hidden sm:inline-flex`} aria-label={t("close")}>
                    <Icon name="close" />
                </button>
            </header>

            <div
                className={`relative flex-1 min-h-0 ${zoomed ? "overflow-auto" : "overflow-hidden flex items-center justify-center"}`}
                onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
                onTouchEnd={onTouchEnd}
                onClick={(e) => e.target === e.currentTarget && onClose()}
            >
                <img
                    key={item.id}
                    src={full[item.id] ? item.url : item.thumb || item.url}
                    alt={t("photo")}
                    draggable={false}
                    onDoubleClick={() => setZoomed(!zoomed)}
                    onClick={() => zoomed && setZoomed(false)}
                    title={t("zoom")}
                    className={zoomed ? "max-w-none w-[220%] cursor-zoom-out m-auto" : "max-w-full max-h-full object-contain cursor-zoom-in select-none"}
                />
                <img src={item.url} alt="" className="hidden" onLoad={() => setFull((f) => ({ ...f, [item.id]: true }))} />
                {!zoomed && index > 0 && (
                    <button type="button" onClick={() => go(-1)} className={`${btn} absolute left-2 top-1/2 -translate-y-1/2 hidden sm:inline-flex bg-black/40`} aria-label={t("prevImage")}>
                        <Icon name="back" />
                    </button>
                )}
                {!zoomed && index < items.length - 1 && (
                    <button type="button" onClick={() => go(1)} className={`${btn} absolute right-2 top-1/2 -translate-y-1/2 hidden sm:inline-flex bg-black/40 rotate-180`} aria-label={t("nextImage")}>
                        <Icon name="back" />
                    </button>
                )}
            </div>

            {items.length > 1 && (
                <div ref={strip} className="flex gap-2 overflow-x-auto p-2 justify-start sm:justify-center pb-[max(0.5rem,env(safe-area-inset-bottom))]">
                    {items.map((it, i) => (
                        <button key={it.id} type="button" onClick={() => { setZoomed(false); setIndex(i); }} className={`shrink-0 rounded overflow-hidden border-2 ${i === index ? "border-white" : "border-transparent opacity-60"}`} aria-label={`${t("photo")} ${num(i + 1)}`}>
                            <img src={it.thumb || it.url} alt="" className="w-14 h-14 object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ImageViewer;
