import React, { useState } from "react";
import { api } from "../../lib/api";
import Modal from "./Modal";
import UserSearch from "./UserSearch";

// group thakle member add, na thakle notun group
const GroupModal = ({ group, onClose, onDone }) => {
    const [name, setName] = useState("");
    const [picked, setPicked] = useState([]);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const existing = group ? group.members.map((m) => m._id) : [];

    const submit = async () => {
        setBusy(true);
        setError("");
        try {
            const memberIds = picked.map((u) => u._id);
            const conv = group
                ? await api(`/conversations/${group._id}/members`, { method: "POST", body: { memberIds } })
                : await api("/conversations/group", { method: "POST", body: { name, memberIds } });
            onDone(conv);
        } catch (err) {
            setError(err.message);
            setBusy(false);
        }
    };

    return (
        <Modal title={group ? "Add members" : "New group"} onClose={onClose}>
            {error && <div className="alert alert-error text-sm">{error}</div>}
            {!group && (
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Group name" className="input input-bordered w-full" />
            )}
            <div className="flex flex-wrap gap-2">
                {picked.map((u) => (
                    <button key={u._id} type="button" onClick={() => setPicked(picked.filter((p) => p._id !== u._id))} className="badge badge-primary">
                        {u.name} ✕
                    </button>
                ))}
            </div>
            <UserSearch exclude={[...existing, ...picked.map((u) => u._id)]} onPick={(u) => setPicked([...picked, u])} />
            <button
                type="button"
                onClick={submit}
                disabled={busy || (group ? picked.length < 1 : !name.trim() || picked.length < 2)}
                className="btn btn-primary w-full"
            >
                {group ? "Add" : "Create group"}
            </button>
        </Modal>
    );
};

export default GroupModal;
