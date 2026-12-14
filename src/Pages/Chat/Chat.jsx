import React, { useState } from "react";
import BrandLogo from "../../Components/BrandLogo";
import { useLang } from "../../i18n/LanguageProvider";
import { useConfirm } from "../../Providers/ConfirmProvider";
import useAuth from "../../Hooks/useAuth";
import useChat from "../../Hooks/useChat";
import useNotify from "../../Hooks/useNotify";
import { chatInfo } from "../../lib/format";
import ActionList from "./ActionList";
import { useBlock } from "./blockActions";
import ChatWindow from "./ChatWindow";
import FriendPicker from "./FriendPicker";
import NicknameModal from "./NicknameModal";
import ThemeModal from "./ThemeModal";
import ProfileModal from "./ProfileModal";
import Sidebar from "./Sidebar";

const Chat = () => {
    const { fbUser, user } = useAuth();
    const chat = useChat(fbUser.uid);
    const [picker, setPicker] = useState(null); // "new" | "add" | null
    const [profile, setProfile] = useState(false);
    const [menuId, setMenuId] = useState(null);
    useNotify(chat.conversations, user._id, chat.activeId, chat.open);
    const lang = useLang();
    const { t, tError } = lang;
    const confirm = useConfirm();
    const { block, unblock } = useBlock(chat.act);
    const [custom, setCustom] = useState(null); // { type: "nickname" | "theme", id }

    const active = chat.conversations.find((c) => c._id === chat.activeId);
    const menu = chat.conversations.find((c) => c._id === menuId);

    const openFresh = (id) => {
        chat.open(id);
        chat.refresh();
    };

    const startChat = async (userId) => {
        const conv = await chat.act("/conversations/direct", { method: "POST", body: { userId } });
        if (conv) openFresh(conv._id);
    };

    // list theke sore gele khola chat bondho
    const closeIf = (id) => id === chat.activeId && chat.open(null);

    const setState = (conv, body) => {
        if (body.hidden || body.archived) closeIf(conv._id);
        chat.act(`/conversations/${conv._id}/state`, { method: "PATCH", body });
    };

    const other = menu && !menu.isGroup && chatInfo(menu, user._id, lang).other;
    const customChat = custom && chat.conversations.find((c) => c._id === custom.id);

    const chatActions = menu && [
        menu._id === chat.activeId && { label: t("closeChat"), run: () => chat.open(null) },
        menu.canSend && { label: t("nicknames"), run: () => setCustom({ type: "nickname", id: menu._id }) },
        { label: t("chatTheme"), run: () => setCustom({ type: "theme", id: menu._id }) },
        { label: t(menu.pinned ? "unpin" : "pin"), run: () => setState(menu, { pinned: !menu.pinned }) },
        { label: t(menu.archived ? "unarchive" : "archive"), run: () => setState(menu, { archived: !menu.archived }) },
        { label: t(menu.hidden ? "unhide" : "hide"), run: () => setState(menu, { hidden: !menu.hidden }) },
        menu.isGroup && menu.admin === user._id && {
            label: t("addMembers"),
            run: () => {
                chat.open(menu._id);
                setPicker("add");
            },
        },
        menu.isGroup && {
            label: t("leaveGroup"),
            danger: true,
            run: async () => {
                if (!(await confirm(t("confirmLeave")))) return;
                closeIf(menu._id);
                chat.act(`/conversations/${menu._id}/leave`, { method: "POST" });
            },
        },
        other && {
            label: t(other.blockedByMe ? "unblock" : "block"),
            danger: !other.blockedByMe,
            run: () => (other.blockedByMe ? unblock(other) : block(other)),
        },
        {
            label: t("deleteChat"),
            danger: true,
            run: async () => {
                if (!(await confirm(t("confirmDeleteChat")))) return;
                closeIf(menu._id);
                chat.act(`/conversations/${menu._id}`, { method: "DELETE" });
            },
        },
    ];

    return (
        <div className="flex h-dvh w-full max-w-screen-2xl mx-auto overflow-hidden bg-base-100 text-base-content xl:border-x xl:border-base-300">
            <Sidebar
                chat={{ ...chat, activeId: active?._id }}
                onStartChat={startChat}
                onNewGroup={() => setPicker("new")}
                onProfile={() => setProfile(true)}
                onChatMenu={(c) => setMenuId(c._id)}
            />
            {active ? (
                <ChatWindow key={active._id} conversation={active} chat={chat} onChatMenu={(c) => setMenuId(c._id)} />
            ) : (
                <div className="hidden md:flex flex-1 flex-col gap-3 items-center justify-center chat-bg ct-default">
                    <BrandLogo tagline />
                    <p className="opacity-70">{t("selectChat")}</p>
                </div>
            )}
            {menu && <ActionList title={chatInfo(menu, user._id, lang).name} actions={chatActions} onClose={() => setMenuId(null)} />}
            {picker && (picker === "new" || active) && (
                <FriendPicker
                    group={picker === "add" ? active : null}
                    friends={chat.social.friends}
                    act={chat.act}
                    onClose={() => setPicker(null)}
                    onDone={(id) => {
                        setPicker(null);
                        openFresh(id);
                    }}
                />
            )}
            {profile && (
                <ProfileModal
                    blocked={chat.social.blocked}
                    act={chat.act}
                    onClose={() => setProfile(false)}
                    onSaved={chat.refresh}
                />
            )}
            {customChat && custom.type === "nickname" && (
                <NicknameModal conversation={customChat} act={chat.act} onClose={() => setCustom(null)} />
            )}
            {customChat && custom.type === "theme" && (
                <ThemeModal conversation={customChat} act={chat.act} onClose={() => setCustom(null)} />
            )}
            {chat.error && (
                <div className="toast toast-top toast-center z-[1000] w-full max-w-sm">
                    <button type="button" onClick={() => chat.setError("")} className="alert alert-error whitespace-normal text-left">
                        {tError(chat.error)} ✕
                    </button>
                </div>
            )}
        </div>
    );
};

export default Chat;
