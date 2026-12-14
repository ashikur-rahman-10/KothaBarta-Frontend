import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import Icon from "../../Components/Icon";
import useAuth from "../../Hooks/useAuth";
import { api } from "../../lib/api";
import { compressImage } from "../../lib/image";
import { useLang } from "../../i18n/LanguageProvider";
import { useTheme } from "../../Providers/ThemeProvider";

// shurute lage na, tai alada file-e load hoy
const EmojiPicker = lazy(() => import("emoji-picker-react"));

const MAX_IMAGES = 10;
const EMOJI_CATEGORIES = [
    ["suggested", "emojiSuggested"],
    ["smileys_people", "emojiSmileys"],
    ["animals_nature", "emojiAnimals"],
    ["food_drink", "emojiFood"],
    ["travel_places", "emojiTravel"],
    ["activities", "emojiActivities"],
    ["objects", "emojiObjects"],
    ["symbols", "emojiSymbols"],
    ["flags", "emojiFlags"],
];

const Composer = ({ conversationId, replyName, replyTo, onCancelReply, onPending, onSettled, onError }) => {
    const { user } = useAuth();
    const { dark } = useTheme();
    const { t, tError, lang } = useLang();
    const [notice, setNotice] = useState(""); // ekhankar error, bhasha bodlale-o thik thake
    const [text, setText] = useState("");
    const [images, setImages] = useState([]); // { src, w, h }
    const [showEmoji, setShowEmoji] = useState(false);
    const fileRef = useRef(null);
    const areaRef = useRef(null);
    const typedAt = useRef(0);
    const chain = useRef(Promise.resolve()); // pathanor kromo thik rakhte

    // lekha barle textarea nije theke boro hoy
    useEffect(() => {
        const el = areaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
    }, [text]);

    const change = (e) => {
        setText(e.target.value);
        // 3 second-e ekbar-er beshi "typing" pathano hoy na
        if (e.target.value && Date.now() - typedAt.current > 3000) {
            typedAt.current = Date.now();
            api(`/conversations/${conversationId}/typing`, { method: "POST" }).catch(() => {});
        }
    };

    const pickFiles = async (e) => {
        const files = [...e.target.files];
        e.target.value = "";
        const room = MAX_IMAGES - images.length;
        setNotice(files.length > room ? "max" : "");
        for (const file of files.slice(0, room)) {
            try {
                const { dataUrl, width, height } = await compressImage(file);
                setImages((list) => [...list, { src: dataUrl, w: width, h: height }].slice(0, MAX_IMAGES));
            } catch (err) {
                setNotice(err.message);
            }
        }
    };

    // Send chaple message sathe sathe chat-e dekha jay (pathano hocche), server-er uttor pele sthayi hoy.
    // protita chobi alada message; caption ar reply prothom-tar sathe
    const send = (e) => {
        e?.preventDefault();
        if (!text.trim() && !images.length) return;
        const body = text;
        const batch = images;
        const reply = replyTo;
        setText("");
        setImages([]);
        setShowEmoji(false);
        setNotice("");
        onCancelReply();

        const stamp = Date.now();
        const items = (batch.length ? batch : [null]).map((img, i) => ({
            _id: `tmp-${stamp}-${i}`,
            clientId: `${stamp}-${i}`,
            conversation: conversationId,
            pending: true,
            sender: { _id: user._id, name: user.name },
            text: i === 0 ? body : "",
            image: img?.src || "",
            imageThumb: img?.src || "",
            imageW: img?.w,
            imageH: img?.h,
            replyTo: i === 0 ? reply || undefined : undefined,
            createdAt: new Date(stamp).toISOString(),
        }));
        items.forEach(onPending);

        chain.current = chain.current.then(async () => {
            for (let i = 0; i < items.length; i++) {
                try {
                    const saved = await api(`/conversations/${conversationId}/messages`, {
                        method: "POST",
                        body: { text: items[i].text, imageData: batch[i]?.src, replyTo: i === 0 ? reply?._id : undefined, clientId: items[i].clientId },
                    });
                    onSettled(items[i], saved);
                } catch (err) {
                    // fail hole baki gulo soriye, lekha/chobi abar composer-e fire dewa
                    items.slice(i).forEach((item) => onSettled(item, null));
                    if (i === 0 && body) setText((current) => current || body);
                    setImages((current) => (current.length ? current : batch.slice(i)));
                    onError(err.message);
                    return;
                }
            }
        });
    };

    const onKeyDown = (e) => {
        const touch = window.matchMedia("(pointer: coarse)").matches;
        if (e.key === "Enter" && !touch && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
    };

    return (
        <div className="relative bg-base-200 border-t border-base-300 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            {showEmoji && (
                <div className="absolute bottom-full inset-x-2 sm:right-auto sm:w-80 z-10 anim-in">
                    <Suspense fallback={<div className="h-40 rounded-xl bg-base-100 grid place-items-center"><span className="loading loading-spinner"></span></div>}>
                        <EmojiPicker
                            key={lang}
                            searchPlaceHolder={t("searchEmoji")}
                            categories={EMOJI_CATEGORIES.map(([category, key]) => ({ category, name: t(key) }))}
                            previewConfig={{ showPreview: false }}
                            skinTonesDisabled
                            theme={dark ? "dark" : "light"}
                            width="100%"
                            height="min(380px, 45dvh)"
                            onEmojiClick={(emoji) => setText((current) => current + emoji.emoji)}
                        />
                    </Suspense>
                </div>
            )}
            {replyTo && (
                <div className="flex justify-between items-center bg-base-100 border-l-4 border-primary rounded p-2 mb-2 text-sm anim-in">
                    <span className="truncate min-w-0"><b>{replyName}:</b> {replyTo.text || `📷 ${t("photo")}`}</span>
                    <button type="button" onClick={onCancelReply} className="px-2 shrink-0" aria-label={t("cancelReply")}>
                        <Icon name="close" className="w-4 h-4" />
                    </button>
                </div>
            )}
            {images.length > 0 && (
                <div className="mb-2 flex gap-2 overflow-x-auto pt-1">
                    {images.map((img, i) => (
                        <div key={img.src.slice(-40) + i} className="relative shrink-0 anim-in">
                            <img src={img.src} alt={`${t("photo")} ${i + 1}`} className="h-20 w-20 object-cover rounded" />
                            <button type="button" onClick={() => setImages((list) => list.filter((_, n) => n !== i))} className="btn btn-xs btn-circle absolute top-0 right-0" aria-label={t("removeImage", { n: i + 1 })}>
                                <Icon name="close" className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
            {notice && (
                <p role="alert" className="text-error text-sm mb-1">
                    {notice === "max" ? t("maxImages", { n: MAX_IMAGES }) : tError(notice)}
                </p>
            )}
            <form onSubmit={send} className="flex items-end gap-1">
                <button type="button" onClick={() => setShowEmoji(!showEmoji)} className="btn btn-ghost btn-circle btn-sm sm:btn-md" aria-label={t("emoji")}>
                    <Icon name="smile" className="w-6 h-6" />
                </button>
                <button type="button" onClick={() => fileRef.current.click()} className="btn btn-ghost btn-circle btn-sm sm:btn-md" aria-label={t("attachImage")}>
                    <Icon name="clip" className="w-6 h-6" />
                </button>
                <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={pickFiles} />
                <textarea ref={areaRef} rows={1} value={text} maxLength={4000} onChange={change} onKeyDown={onKeyDown} placeholder={t("typeMessage")} className="textarea textarea-bordered rounded-3xl bg-base-100 flex-1 min-w-0 text-base resize-none leading-snug" />
                <button className="btn btn-primary btn-circle" aria-label={t("send")}>
                    <Icon name="send" />
                </button>
            </form>
        </div>
    );
};

export default Composer;
