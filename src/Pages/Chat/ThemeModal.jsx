import React from "react";
import { useLang } from "../../i18n/LanguageProvider";
import { CHAT_THEMES } from "../../lib/chatThemes";
import Modal from "./Modal";

const ThemeModal = ({ conversation, act, onClose }) => {
    const { t } = useLang();

    const pick = (theme) => {
        act(`/conversations/${conversation._id}/state`, { method: "PATCH", body: { theme } });
        onClose();
    };

    return (
        <Modal title={t("chatTheme")} onClose={onClose}>
            <p className="text-sm opacity-70">{t("themeHint")}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {CHAT_THEMES.map((name) => (
                    <button
                        key={name}
                        type="button"
                        onClick={() => pick(name)}
                        aria-pressed={conversation.theme === name}
                        className={`ct-${name} chat-bg rounded-xl p-3 h-24 flex flex-col justify-between items-end border-2 ${conversation.theme === name ? "border-primary" : "border-base-300"}`}
                    >
                        <span className="bubble-mine block h-5 w-14 rounded-xl rounded-br-sm"></span>
                        <span className="self-start text-sm font-semibold">{t(`theme_${name}`)}</span>
                    </button>
                ))}
            </div>
        </Modal>
    );
};

export default ThemeModal;
