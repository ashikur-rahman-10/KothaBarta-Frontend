import React, { useState } from "react";
import Avatar from "../../Components/Avatar";
import useAuth from "../../Hooks/useAuth";
import { useLang } from "../../i18n/LanguageProvider";
import { chatInfo } from "../../lib/format";
import Modal from "./Modal";

const ForwardModal = ({ message, chat, onClose }) => {
    const { user } = useAuth();
    const [busy, setBusy] = useState(false);
    const lang = useLang();

    const forward = async (conversationId) => {
        setBusy(true);
        await chat.act(`/messages/${message._id}/forward`, { method: "POST", body: { conversationId } });
        onClose();
    };

    return (
        <Modal title={lang.t("forwardTo")} onClose={onClose}>
            {chat.conversations
                .filter((c) => c.canSend && !c.hidden)
                .map((c) => {
                    const info = chatInfo(c, user._id, lang);
                    return (
                        <button key={c._id} type="button" disabled={busy} onClick={() => forward(c._id)} className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-base-200">
                            <Avatar name={info.name} src={info.photo} size="w-9 h-9" />
                            <span className="truncate">{info.name}</span>
                        </button>
                    );
                })}
        </Modal>
    );
};

export default ForwardModal;
