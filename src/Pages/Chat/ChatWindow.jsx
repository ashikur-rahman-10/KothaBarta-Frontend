import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import Avatar from "../../Components/Avatar";
import Icon from "../../Components/Icon";
import { useLang } from "../../i18n/LanguageProvider";
import { useConfirm } from "../../Providers/ConfirmProvider";
import useAuth from "../../Hooks/useAuth";
import { chatInfo, dayLabel, senderName, statusLine } from "../../lib/format";
import ActionList from "./ActionList";
import { useBlock } from "./blockActions";
import Composer from "./Composer";
import ContactModal from "./ContactModal";
import ForwardModal from "./ForwardModal";
import { downloadImage } from "../../lib/download";
import MessageBubble from "./MessageBubble";

const ImageViewer = lazy(() => import("./ImageViewer"));
const reduceMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const ChatWindow = ({ conversation, chat, onChatMenu }) => {
    const { user } = useAuth();
    const { hasMore, act } = chat;
    // server-e eshe gele pending-er dorkar nei
    const pending = chat.pending.filter((p) => !chat.messages.some((m) => m.clientId === p.clientId));
    const messages = pending.length ? [...chat.messages, ...pending] : chat.messages;
    const lastId = messages[messages.length - 1]?._id;
    const seen = useRef(null); // ei chat-e age theke ja chilo
    const opened = useRef(false);
    const [replyTo, setReplyTo] = useState(null);
    const [selected, setSelected] = useState(null);
    const [forwarding, setForwarding] = useState(null);
    const [viewer, setViewer] = useState(null); // message _id
    const listRef = useRef(null);
    const stick = useRef(true); // user niche ache kina
        const lang = useLang();
    const { t } = lang;
    const confirm = useConfirm();
    const { unblock } = useBlock(act);
    const [profile, setProfile] = useState(false); // profile modal khola
    const info = chatInfo(conversation, user._id, lang);
    const others = conversation.members.filter((m) => m._id !== user._id);

    // chobi pore load hole, niche thakle niche-i rakhi
    const toBottom = () => {
        const list = listRef.current;
        if (list && stick.current) list.scrollTop = list.scrollHeight;
    };

    // notun message ashle smooth scroll, chat khulle ek lafe niche
    useEffect(() => {
        const list = listRef.current;
        if (!list || !stick.current) return;
        list.scrollTo({ top: list.scrollHeight, behavior: opened.current && !reduceMotion() ? "smooth" : "auto" });
        if (messages.length) opened.current = true;
    }, [lastId]);

    useEffect(() => {
        if (chat.messages.length) seen.current = new Set(chat.messages.map((m) => m._id));
    });

    // Esc chaple chat bondho (menu/modal khola thakle age sheta bondho hobe)
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape" && !document.querySelector(".modal-open, [data-viewer]")) chat.open(null);
        };
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    });

    // chat samne khola thakle "seen" pathano
    useEffect(() => {
        const markRead = () => {
            if (!document.hidden && conversation.unread > 0) {
                act(`/conversations/${conversation._id}/read`, { method: "POST" });
            }
        };
        markRead();
        document.addEventListener("visibilitychange", markRead);
        return () => document.removeEventListener("visibilitychange", markRead);
    }, [conversation._id, conversation.unread]);

    const isRead = (m) =>
        others.length > 0 && others.every((o) => new Date(conversation.readBy[o._id] || 0) >= new Date(m.createdAt));

    const gallery = messages
        .filter((m) => m.image && !m.unsent)
        .map((m) => ({ id: m._id, url: m.image, thumb: m.imageThumb || m.image, createdAt: m.createdAt, sender: senderName(conversation, m.sender), message: m }));
    const viewerIndex = viewer ? gallery.findIndex((g) => g.id === viewer) : -1;
    const save = (message) => downloadImage(message).catch((err) => chat.setError(err.message));

    const confirmThen = async (key, path, method) => {
        if (await confirm(t(key))) act(path, { method });
    };

    const actions = selected && [
        !selected.unsent && conversation.canSend && { label: t("reply"), run: () => setReplyTo(selected) },
        !selected.unsent && { label: t("forward"), run: () => setForwarding(selected) },
        !selected.unsent && selected.image && { label: t("downloadImage"), run: () => save(selected) },
        !selected.unsent && selected.text && {
            label: t("copy"),
            run: () => navigator.clipboard?.writeText(selected.text).catch(() => chat.setError("unknown")),
        },
        {
            label: t("deleteForMe"),
            danger: true,
            run: () => confirmThen("confirmDeleteMessage", `/messages/${selected._id}`, "DELETE"),
        },
        !selected.unsent && selected.sender?._id === user._id && {
            label: t("unsend"),
            danger: true,
            run: () => confirmThen("confirmUnsend", `/messages/${selected._id}/unsend`, "POST"),
        },
    ];

    return (
        <section className={`flex flex-col flex-1 min-w-0 min-h-0 anim-fade ct-${conversation.theme}`}>
            <header className="flex items-center gap-2 p-2 sm:px-3 bg-base-200 border-b border-base-300">
                <button type="button" onClick={() => chat.open(null)} className="btn btn-sm btn-circle btn-ghost md:hidden" aria-label={t("closeChat")}>
                    <Icon name="back" />
                </button>
                <button type="button" onClick={() => setProfile(true)} className="flex items-center gap-2 flex-1 min-w-0 text-left rounded-lg hover:bg-base-300/50 transition-colors -m-1 p-1" aria-label={t("viewProfile")}>
                    <Avatar name={info.name} src={info.photo} online={info.other?.online} size="w-10 h-10" />
                    <span className="flex-1 min-w-0">
                        <span className="block font-bold truncate">{info.name}</span>
                        <span className="block text-xs opacity-70 truncate">{statusLine(conversation, user._id, lang)}</span>
                    </span>
                </button>
                <button type="button" onClick={() => onChatMenu(conversation)} className="btn btn-sm btn-circle btn-ghost" aria-label={t("options")}>
                    <Icon name="more" />
                </button>
                <button type="button" onClick={() => chat.open(null)} className="hidden md:inline-flex btn btn-sm btn-circle btn-ghost" aria-label={t("closeChat")} title={`${t("closeChat")} (Esc)`}>
                    <Icon name="close" />
                </button>
            </header>
            <div
                ref={listRef}
                onScroll={(e) => {
                    const el = e.currentTarget;
                    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
                }}
                className="chat-bg flex-1 min-h-0 overflow-y-auto overscroll-contain p-2 sm:p-3 lg:px-10"
            >
                {hasMore && (
                    <button type="button" onClick={chat.loadOlder} className="btn btn-xs mx-auto flex mb-2">{t("older")}</button>
                )}
                {chat.threadLoading && (
                    <div className="space-y-3 animate-pulse" aria-hidden="true">
                        {[["w-2/5", false], ["w-1/2", true], ["w-1/3", false], ["w-3/5", true]].map(([w, mine], i) => (
                            <div key={i} className={`flex ${mine ? "justify-end" : ""}`}>
                                <div className={`h-10 ${w} rounded-2xl bg-base-100/70`}></div>
                            </div>
                        ))}
                    </div>
                )}
                {messages.map((m, i) => {
                    const mine = m.sender?._id === user._id;
                    // shudhu kichukkhon age asha onner message-e animation (puron message/load-older-e na)
                    const fresh = !mine && seen.current && !seen.current.has(m._id) && Date.now() - new Date(m.createdAt) < 15000;
                    const newDay = i === 0 || dayLabel(m.createdAt, lang) !== dayLabel(messages[i - 1].createdAt, lang);
                    return (
                        <React.Fragment key={m.clientId || m._id}>
                            {newDay && (
                                <p className="text-center my-3">
                                    <span className="text-xs bg-base-100 rounded-full px-3 py-1 shadow-sm">{dayLabel(m.createdAt, lang)}</span>
                                </p>
                            )}
                            <MessageBubble
                                message={m}
                                name={senderName(conversation, m.sender)}
                                replyName={m.replyTo && senderName(conversation, m.replyTo.sender)}
                                mine={mine}
                                animate={Boolean(m.pending || fresh)}
                                showName={conversation.isGroup}
                                read={isRead(m)}
                                onMenu={setSelected}
                                onImageLoad={toBottom}
                                onOpenImage={(msg) => setViewer(msg._id)}
                            />
                        </React.Fragment>
                    );
                })}
            </div>
            {conversation.canSend ? (
                <Composer
                    conversationId={conversation._id}
                    replyName={replyTo && senderName(conversation, replyTo.sender)}
                    replyTo={replyTo}
                    onCancelReply={() => setReplyTo(null)}
                    onPending={(item) => {
                        stick.current = true;
                        chat.addPending(item);
                    }}
                    onSettled={chat.settle}
                    onError={chat.setError}
                />
            ) : (
                <div className="p-4 text-center text-sm bg-base-200">
                    {info.other?.blockedByMe ? (
                        <>
                            <p className="mb-2">{t("youBlocked")}</p>
                            <button type="button" onClick={() => unblock(info.other)} className="btn btn-sm btn-primary">{t("unblock")}</button>
                        </>
                    ) : (
                        <p>{t("cannotSendHere")}</p>
                    )}
                </div>
            )}
            {profile && (
                <ContactModal conversation={conversation} startId={conversation.isGroup ? null : info.other?._id} myId={user._id} act={act} onClose={() => setProfile(false)} />
            )}
            {viewerIndex >= 0 && (
                <Suspense fallback={null}>
                    <ImageViewer items={gallery} start={viewerIndex} onClose={() => setViewer(null)} onDownload={save} />
                </Suspense>
            )}
            {selected && <ActionList title={t("message")} actions={actions} onClose={() => setSelected(null)} />}
            {forwarding && <ForwardModal message={forwarding} chat={chat} onClose={() => setForwarding(null)} />}
        </section>
    );
};

export default ChatWindow;
