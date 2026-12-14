import React, { useState } from "react";
import Avatar from "../../Components/Avatar";
import Icon from "../../Components/Icon";
import ThemeToggle from "../../Components/ThemeToggle";
import { useLang } from "../../i18n/LanguageProvider";
import LanguageToggle from "../../Components/LanguageToggle";
import useAuth from "../../Hooks/useAuth";
import { chatInfo, listTime, previewText, statusLine } from "../../lib/format";
import NotificationBanner from "./NotificationBanner";
import PeoplePanel from "./PeoplePanel";

const Sidebar = ({ chat, onStartChat, onNewGroup, onProfile, onChatMenu }) => {
    const { user } = useAuth();
    const lang = useLang();
    const { t, num } = lang;
    const [tab, setTab] = useState("chats"); // chats | people
    const [view, setView] = useState("main"); // main | archived | hidden
    const [filter, setFilter] = useState("");

    const inView = (c) => {
        if (view === "hidden") return c.hidden;
        if (view === "archived") return c.archived && !c.hidden;
        return !c.hidden && !c.archived;
    };
    const list = chat.conversations
        .filter(inView)
        .filter((c) => chatInfo(c, user._id, lang).name.toLowerCase().includes(filter.toLowerCase()))
        .sort((a, b) => b.pinned - a.pinned);

    const archivedCount = chat.conversations.filter((c) => c.archived && !c.hidden).length;
    const hiddenCount = chat.conversations.filter((c) => c.hidden).length;
    const requests = chat.social.incoming.length;
    const tabClass = (name) => `flex-1 flex items-center justify-center gap-2 py-2 border-b-2 font-semibold ${tab === name ? "border-primary text-primary" : "border-transparent opacity-70"}`;

    return (
        <aside className={`${chat.activeId ? "hidden md:flex" : "flex"} flex-col w-full min-h-0 bg-base-100 md:w-80 lg:w-96 md:shrink-0 md:border-r border-base-300`}>
            <div className="p-3 flex items-center gap-2 bg-base-200">
                <button type="button" onClick={onProfile} className="flex items-center gap-2 flex-1 min-w-0 text-left" title={t("settings")}>
                    <Avatar name={user.name} src={user.photoURL} size="w-10 h-10" />
                    <span className="min-w-0">
                        <span className="block font-bold truncate">{user.name}</span>
                        <span className="block text-xs opacity-70 truncate">@{user.username}</span>
                    </span>
                </button>
                <LanguageToggle />
                <ThemeToggle />
                <button type="button" onClick={onNewGroup} className="btn btn-ghost btn-circle btn-sm" title={t("newGroup")} aria-label={t("newGroup")}>
                    <Icon name="users" />
                </button>
                <button type="button" onClick={onProfile} className="btn btn-ghost btn-circle btn-sm" title={t("settings")} aria-label={t("settings")}>
                    <Icon name="more" />
                </button>
            </div>

            <NotificationBanner />

            <nav className="flex border-b border-base-300">
                <button type="button" onClick={() => setTab("chats")} className={tabClass("chats")}>
                    <Icon name="chat" /> {t("chats")}
                </button>
                <button type="button" onClick={() => setTab("people")} className={tabClass("people")}>
                    <Icon name="users" /> {t("people")}
                    {requests > 0 && <span className="badge badge-primary badge-sm">{num(requests)}</span>}
                </button>
            </nav>

            {tab === "people" ? (
                <PeoplePanel
                    social={chat.social}
                    act={chat.act}
                    onStartChat={(id) => {
                        setTab("chats");
                        setView("main");
                        onStartChat(id);
                    }}
                />
            ) : (
                <>
                    <div className="p-2">
                        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={t("searchChat")} className="input input-sm h-10 w-full bg-base-200 text-base md:text-sm" />
                    </div>
                    {view !== "main" && (
                        <button type="button" onClick={() => setView("main")} className="flex items-center gap-2 px-4 py-2 font-semibold text-primary">
                            <Icon name="back" /> {t(view)}
                        </button>
                    )}
                    <ul className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
                        {view === "main" &&
                            [["archived", `📥 ${t("archived")}`, archivedCount], ["hidden", `🙈 ${t("hidden")}`, hiddenCount]].map(
                                ([key, label, count]) =>
                                    count > 0 && (
                                        <li key={key}>
                                            <button type="button" onClick={() => setView(key)} className="flex justify-between w-full px-4 py-2 text-sm hover:bg-base-200">
                                                <span>{label}</span>
                                                <span className="opacity-70">{num(count)}</span>
                                            </button>
                                        </li>
                                    )
                            )}
                        {!chat.loaded &&
                            [0, 1, 2, 3, 4, 5].map((i) => (
                                <li key={i} className="flex items-center gap-3 px-3 py-3 animate-pulse" aria-hidden="true">
                                    <div className="w-11 h-11 rounded-full bg-base-300"></div>
                                    <div className="flex-1 space-y-2">
                                        <div className="h-3 w-1/2 rounded bg-base-300"></div>
                                        <div className="h-3 w-3/4 rounded bg-base-200"></div>
                                    </div>
                                </li>
                            ))}
                        {chat.loaded && !list.length && <li className="p-4 text-sm text-center opacity-70">{t("noChats")}</li>}
                        {list.map((c) => {
                            const info = chatInfo(c, user._id, lang);
                            const preview = previewText(c, lang);
                            const typing = c.typing.length > 0;
                            return (
                                <li key={c._id} className={`flex items-center transition-colors hover:bg-base-200 ${c._id === chat.activeId ? "bg-base-200" : ""}`}>
                                    <button type="button" onClick={() => chat.open(c._id)} className="flex flex-1 min-w-0 items-center gap-3 px-3 py-2.5 text-left">
                                        <Avatar name={info.name} src={info.photo} online={info.other?.online} />
                                        <span className="flex-1 min-w-0">
                                            <span className="flex justify-between gap-2">
                                                <span className="font-semibold truncate">{info.name}</span>
                                                <span className={`text-xs shrink-0 ${c.unread ? "text-primary font-bold" : "opacity-60"}`}>{preview && listTime(c.lastMessageAt, lang)}</span>
                                            </span>
                                            <span className="flex justify-between gap-2">
                                                <span className={`text-sm truncate ${typing ? "text-primary" : "opacity-70"}`}>{typing ? statusLine(c, user._id, lang) : preview}</span>
                                                <span className="flex items-center gap-1 shrink-0">
                                                    {c.pinned && <span className="text-xs" title={t("pinned")}>📌</span>}
                                                    {c.unread > 0 && <span className="badge badge-primary badge-sm">{num(c.unread)}</span>}
                                                </span>
                                            </span>
                                        </span>
                                    </button>
                                    <button type="button" onClick={() => onChatMenu(c)} className="btn btn-ghost btn-xs btn-circle mr-1" aria-label={`${info.name}: ${t("options")}`}>
                                        <Icon name="down" className="w-4 h-4" />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
        </aside>
    );
};

export default Sidebar;
