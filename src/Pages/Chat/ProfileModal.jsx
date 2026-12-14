import React, { useRef, useState } from "react";
import Avatar from "../../Components/Avatar";
import LanguageToggle from "../../Components/LanguageToggle";
import { useLang } from "../../i18n/LanguageProvider";
import useAuth from "../../Hooks/useAuth";
import { api } from "../../lib/api";
import { compressImage } from "../../lib/image";
import { useBlock } from "./blockActions";
import { showNotification } from "../../lib/notify";
import Modal from "./Modal";
import UserRow from "./UserRow";

const ProfileModal = ({ blocked, act, onClose, onSaved }) => {
    const { user, setUser, logout } = useAuth();
    const [form, setForm] = useState({
        name: user.name,
        username: user.username || "",
        phone: user.phone || "",
        about: user.about || "",
    });
    const [message, setMessage] = useState({ type: "", text: "" });
    const [busy, setBusy] = useState(false);
    const [permission, setPermission] = useState("Notification" in window ? Notification.permission : "unsupported");
    const [showBlocked, setShowBlocked] = useState(false);
    const fileRef = useRef(null);
    const { t, tError, num } = useLang();
    const { unblock } = useBlock(act);

    const run = async (task, done) => {
        setBusy(true);
        setMessage({ type: "", text: "" });
        try {
            setUser(await task());
            setMessage({ type: "alert-success", text: done });
            onSaved();
        } catch (err) {
            setMessage({ type: "alert-error", text: err.message });
        }
        setBusy(false);
    };

    const savePhoto = (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        run(async () => api("/users/me/photo", { method: "PUT", body: { imageData: (await compressImage(file)).dataUrl } }), "photoUpdated");
    };

    const submit = (e) => {
        e.preventDefault();
        run(() => api("/users/me", { method: "PATCH", body: form }), "saved");
    };

    const field = (key, label, props) => (
        <label className="form-control">
            <span className="label-text mb-1">{label}</span>
            <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input input-bordered w-full" {...props} />
        </label>
    );

    if (showBlocked) {
        return (
            <Modal title={t("blockedContacts")} onClose={onClose}>
                <button type="button" onClick={() => setShowBlocked(false)} className="btn btn-sm btn-ghost">← {t("settings")}</button>
                {!blocked.length && <p className="text-sm opacity-70">{t("noBlocked")}</p>}
                {blocked.map((u) => (
                    <UserRow key={u._id} user={u}>
                        <button type="button" onClick={() => unblock(u)} className="btn btn-sm btn-outline">{t("unblock")}</button>
                    </UserRow>
                ))}
            </Modal>
        );
    }

    return (
        <Modal title={t("settings")} onClose={onClose}>
            <div className="flex flex-col items-center gap-2">
                <Avatar name={user.name} src={user.photoURL} size="w-24 h-24 text-3xl" />
                <div className="flex gap-2">
                    <button type="button" disabled={busy} onClick={() => fileRef.current.click()} className="btn btn-sm btn-primary">{t("changePhoto")}</button>
                    {user.photoURL && (
                        <button type="button" disabled={busy} onClick={() => run(() => api("/users/me/photo", { method: "PUT", body: {} }), "photoRemoved")} className="btn btn-sm">{t("remove")}</button>
                    )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={savePhoto} />
                <p className="text-xs opacity-70">{user.email}</p>
            </div>
            {message.text && <div className={`alert ${message.type} text-sm py-2`}>{message.type === "alert-error" ? tError(message.text) : t(message.text)}</div>}
            <form noValidate onSubmit={submit} className="space-y-2">
                {field("name", t("name"), { maxLength: 60 })}
                {field("username", t("username"), { maxLength: 20, autoCapitalize: "none" })}
                {field("phone", t("phone"), { type: "tel", placeholder: "01XXXXXXXXX" })}
                {field("about", t("about"), { maxLength: 140 })}
                <button disabled={busy} className="btn btn-primary w-full">{t("save")}</button>
            </form>
            <LanguageToggle className="btn-outline w-full" />
            {permission === "default" && (
                <button type="button" onClick={() => Notification.requestPermission().then(setPermission)} className="btn btn-outline w-full">{t("enableNotifications")}</button>
            )}
            {permission === "granted" && (
                <button type="button" onClick={() => showNotification({ title: t("appName"), body: t("notifTestBody"), tag: "test" }).catch(() => {})} className="btn btn-outline w-full">{t("notifTest")}</button>
            )}
            {permission === "denied" && <p className="text-sm text-error">{t("notifDenied")}</p>}
            <button type="button" onClick={() => setShowBlocked(true)} className="btn btn-outline w-full justify-between">
                <span>🚫 {t("blockedContacts")}</span>
                <span>{num(blocked.length)}</span>
            </button>
            <button type="button" onClick={logout} className="btn btn-ghost text-error w-full">{t("logout")}</button>
        </Modal>
    );
};

export default ProfileModal;
