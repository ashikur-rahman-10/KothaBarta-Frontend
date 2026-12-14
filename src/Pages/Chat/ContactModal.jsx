import React, { useState } from "react";
import Avatar from "../../Components/Avatar";
import { useLang } from "../../i18n/LanguageProvider";
import { listTime } from "../../lib/format";
import { useBlock } from "./blockActions";
import Modal from "./Modal";

// onno user-er profile dekha: direct chat-e shorashori, group-e member list theke
const ContactModal = ({ conversation, startId, myId, act, onClose }) => {
    const lang = useLang();
    const { t } = lang;
    const { block, unblock } = useBlock(act);
    const [id, setId] = useState(startId);
    // live data: block korle/nickname dile sathe sathe bodle jay
    const member = id && conversation.members.find((m) => m._id === id);

    if (!member) {
        return (
            <Modal title={t("groupMembers")} onClose={onClose}>
                <ul className="menu p-0">
                    {conversation.members.map((m) => (
                        <li key={m._id}>
                            <button type="button" onClick={() => m._id !== myId && setId(m._id)} className="flex items-center gap-3">
                                <Avatar name={m.name} src={m.photoURL} online={m.online} size="w-10 h-10" />
                                <span className="min-w-0 text-left">
                                    <span className="block font-semibold truncate">{m._id === myId ? t("you") : m.nickname || m.name}</span>
                                    {m.username && <span className="block text-xs opacity-70 truncate">@{m.username}</span>}
                                </span>
                                {m._id === conversation.admin && <span className="badge badge-primary badge-sm ml-auto">{t("admin")}</span>}
                            </button>
                        </li>
                    ))}
                </ul>
            </Modal>
        );
    }

    const status = member.online ? t("online") : member.lastSeen ? t("lastSeen", { time: listTime(member.lastSeen, lang) }) : "";
    const close = conversation.isGroup ? () => setId(null) : onClose; // group-e age list-e fire

    return (
        <Modal title={t("viewProfile")} onClose={close}>
            <div className="flex flex-col items-center gap-2 text-center py-2">
                <Avatar name={member.name} src={member.photoURL} online={member.online} size="w-28 h-28 text-4xl" />
                <h4 className="text-xl font-bold break-words max-w-full">{member.nickname || member.name}</h4>
                {member.nickname && <p className="text-sm opacity-70">{member.name}</p>}
                {member.username && <p className="text-sm opacity-70">@{member.username}</p>}
                {status && <p className="text-xs text-primary">{status}</p>}
            </div>
            <div className="rounded-xl bg-base-200 p-3">
                <p className="text-xs opacity-70 mb-1">{t("about")}</p>
                <p className="whitespace-pre-wrap break-words">{member.about || t("noAbout")}</p>
            </div>
            {member.blockedByMe ? (
                <button type="button" onClick={() => unblock(member)} className="btn btn-outline btn-primary w-full">
                    {t("unblock")}
                </button>
            ) : (
                <button type="button" onClick={() => block(member)} className="btn btn-outline btn-error w-full">
                    {t("block")}
                </button>
            )}
            {conversation.isGroup && (
                <button type="button" onClick={close} className="btn btn-ghost w-full">
                    {t("groupMembers")}
                </button>
            )}
        </Modal>
    );
};

export default ContactModal;
