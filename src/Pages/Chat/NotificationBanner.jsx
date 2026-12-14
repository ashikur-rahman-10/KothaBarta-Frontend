import React, { useState } from "react";
import Icon from "../../Components/Icon";
import { useLang } from "../../i18n/LanguageProvider";

const KEY = "kb-notif-later";

const NotificationBanner = () => {
    const { t } = useLang();
    const [permission, setPermission] = useState("Notification" in window ? Notification.permission : "unsupported");
    const [later, setLater] = useState(() => {
        try {
            return localStorage.getItem(KEY) === "1";
        } catch {
            return false;
        }
    });

    if (permission !== "default" || later) return null;

    const dismiss = () => {
        setLater(true);
        try {
            localStorage.setItem(KEY, "1");
        } catch {
            // ignore
        }
    };

    return (
        <div className="m-2 p-3 rounded-xl soft-note flex items-start gap-2 text-sm">
            <span className="flex-1">{t("notifBanner")}</span>
            <button type="button" onClick={() => Notification.requestPermission().then(setPermission)} className="btn btn-primary btn-xs">{t("enableNotifications")}</button>
            <button type="button" onClick={dismiss} className="btn btn-ghost btn-xs btn-circle" aria-label={t("notifLater")} title={t("notifLater")}>
                <Icon name="close" className="w-4 h-4" />
            </button>
        </div>
    );
};

export default NotificationBanner;
