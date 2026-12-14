import React, { useState } from "react";
import { useLang } from "../../i18n/LanguageProvider";
import Modal from "./Modal";
import UserRow from "./UserRow";

// group = null hole notun group, na hole member add
const FriendPicker = ({ group, friends, act, onClose, onDone }) => {
    const [name, setName] = useState("");
    const [picked, setPicked] = useState([]);
    const [busy, setBusy] = useState(false);
    const { t } = useLang();

    const inGroup = group ? group.members.map((m) => m._id) : [];
    const options = friends.filter((f) => !inGroup.includes(f._id));
    const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

    const submit = async () => {
        setBusy(true);
        const result = group
            ? await act(`/conversations/${group._id}/members`, { method: "POST", body: { memberIds: picked } })
            : await act("/conversations/group", { method: "POST", body: { name, memberIds: picked } });
        setBusy(false);
        if (result) onDone(result._id);
    };

    return (
        <Modal title={t(group ? "addMembers" : "newGroup")} onClose={onClose}>
            {!group && <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder={t("groupName")} className="input input-bordered w-full" />}
            {!options.length && <p className="text-sm opacity-70">{t("noFriendsToAdd")}</p>}
            <div className="max-h-64 overflow-y-auto">
                {options.map((f) => (
                    <UserRow key={f._id} user={f}>
                        <input type="checkbox" checked={picked.includes(f._id)} onChange={() => toggle(f._id)} className="checkbox checkbox-primary" aria-label={f.name} />
                    </UserRow>
                ))}
            </div>
            <button type="button" onClick={submit} disabled={busy || (group ? !picked.length : !name.trim() || picked.length < 2)} className="btn btn-primary w-full">
                {t(group ? "add" : "createGroup")}
            </button>
        </Modal>
    );
};

export default FriendPicker;
