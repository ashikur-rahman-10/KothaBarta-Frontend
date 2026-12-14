import React, { memo, useEffect, useRef, useState } from "react";
import Icon from "../../Components/Icon";
import { useLang } from "../../i18n/LanguageProvider";
import { clock } from "../../lib/format";
import { linkify } from "../../lib/linkify";

// jayga age-i rakha hoy (width/height thakle), jate chobi load hole scroll na lafay
function ChatImage({ message, onLoad, onOpen, label }) {
    const [loaded, setLoaded] = useState(false);
    const ref = useRef(null);
    const { imageW: w, imageH: h } = message;
    const ratio = w && h ? Math.min(2, Math.max(0.6, w / h)) : null;
    const src = message.imageThumb || message.image;

    // cache theke ashle load event age-i hoye jete pare
    useEffect(() => {
        if (ref.current?.complete && ref.current.naturalWidth) setLoaded(true);
    }, [src]);

    return (
        <button
            type="button"
            onClick={() => onOpen(message)}
            disabled={message.pending}
            className="block relative overflow-hidden rounded-lg mb-1 bg-base-300/60 cursor-zoom-in"
            style={ratio ? { aspectRatio: String(ratio), width: `${Math.min(w, 320)}px`, maxWidth: "100%" } : undefined}
            aria-label={label}
        >
            {!loaded && <span className="absolute inset-0 animate-pulse bg-base-300"></span>}
            <img
                ref={ref}
                src={src}
                alt=""
                loading={ratio ? "lazy" : "eager"}
                decoding="async"
                onLoad={() => {
                    setLoaded(true);
                    onLoad?.();
                }}
                className={`transition-opacity duration-200 ${loaded ? "opacity-100" : "opacity-0"} ${ratio ? "w-full h-full object-cover" : "max-w-full max-h-52 sm:max-h-64 lg:max-h-80"}`}
            />
            {message.pending && (
                <span className="absolute inset-0 grid place-items-center bg-black/30">
                    <span className="loading loading-spinner text-white"></span>
                </span>
            )}
        </button>
    );
}

const MessageBubble = ({ message, name, replyName, mine, showName, read, animate, onMenu, onImageLoad, onOpenImage }) => {
    const lang = useLang();
    const { t } = lang;

    return (
        <div className={`flex mb-1.5 ${mine ? "justify-end" : "justify-start"}`}>
            <div className={`relative min-w-0 max-w-[85%] sm:max-w-[75%] lg:max-w-[65%] rounded-2xl px-3 py-2 shadow-sm [overflow-wrap:anywhere] ${animate ? "anim-in" : ""} ${mine ? "bubble-mine rounded-br-sm" : "bg-base-100 text-base-content rounded-bl-sm"}`}>
                {showName && !mine && <p className="text-xs font-bold text-accent">{name}</p>}
                {message.unsent ? (
                    <p className="italic opacity-75 text-sm">🚫 {t("unsentMessage")}</p>
                ) : (
                    <>
                        {message.forwarded && <p className="text-xs italic opacity-75">↪ {t("forwarded")}</p>}
                        {message.replyTo && (
                            <div className="border-l-4 border-current rounded bg-black/10 px-2 py-1 mb-1 text-xs">
                                <p className="font-bold">{replyName}</p>
                                <p className="line-clamp-2">{message.replyTo.unsent ? t("unsentMessage") : message.replyTo.text || `📷 ${t("photo")}`}</p>
                            </div>
                        )}
                        {message.image && <ChatImage message={message} onLoad={onImageLoad} onOpen={onOpenImage} label={t("openImage")} />}
                        {message.text && <p className="whitespace-pre-wrap">{linkify(message.text)}</p>}
                    </>
                )}
                <div className="flex justify-end items-center gap-1 text-[11px] opacity-75">
                    <time>{clock(message.createdAt, lang)}</time>
                    {mine && message.pending && <span title={t("sending")}>🕓</span>}
                    {mine && !message.pending && !message.unsent && (
                        <span title={t(read ? "seen" : "sent")} className={read ? "font-black" : ""}>{read ? "✓✓" : "✓"}</span>
                    )}
                    {!message.pending && (
                        <button type="button" onClick={() => onMenu(message)} className="p-1 -m-1" aria-label={t("messageOptions")}>
                            <Icon name="down" className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// callback gulo stable (setter/ref), tai shudhu data bodlale re-render
const same = (a, b) =>
    a.message === b.message && a.name === b.name && a.replyName === b.replyName && a.mine === b.mine &&
    a.showName === b.showName && a.read === b.read && a.animate === b.animate;

export default memo(MessageBubble, same);
