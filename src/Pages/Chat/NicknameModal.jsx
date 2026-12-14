import React, { useState } from "react";
import { useLang } from "../../i18n/LanguageProvider";
import Modal from "./Modal";

const NicknameModal = ({ conversation, act, onClose }) => {
    const { t } = useLang();
    // ekbar-i boshano hoy, jate polling-e lekha muche na jay
    const [values, setValues] = useState(() =>
        Object.fromEntries(conversation.members.map((m) => [m._id, m.nickname || ""]))
    );
    const [savedId, setSavedId] = useState(null);

    const save = async (e, userId) => {
        e.preventDefault();
        const ok = await act(`/conversations/${conversation._id}/nickname`, {
            method: "PUT",
            body: { userId, nickname: values[userId] },
        });
        if (ok) setSavedId(userId);
    };

    return (
        <Modal title={t("nicknames")} onClose={onClose}>
            <p className="text-sm opacity-70">{t("nicknameHint")}</p>
            {conversation.members.map((m) => (
                <form key={m._id} onSubmit={(e) => save(e, m._id)} className="flex items-end gap-2">
                    <label className="form-control flex-1 min-w-0">
                        <span className="label-text mb-1 truncate">{m.name}</span>
                        <input
                            value={values[m._id] ?? ""}
                            maxLength={40}
                            aria-label={t("nicknameFor", { name: m.name })}
                            onChange={(e) => {
                                setSavedId(null);
                                setValues({ ...values, [m._id]: e.target.value });
                            }}
                            className="input input-bordered w-full"
                        />
                    </label>
                    <button className="btn btn-primary">{t(savedId === m._id ? "saved" : "save")}</button>
                </form>
            ))}
        </Modal>
    );
};

export default NicknameModal;
