// sob function-e { t, locale } = useLang() theke ashe
// kichu browser bn-BD-teo AM/PM English-e dey, tai bodle dewa
export const clock = (date, { locale }) => {
    const time = new Date(date).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
    return locale === "bn-BD" ? time.replace(/am/i, "পূর্বাহ্ণ").replace(/pm/i, "অপরাহ্ণ") : time;
};

export function dayLabel(date, { t, locale }) {
    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return t("today");
    if (d.toDateString() === yesterday.toDateString()) return t("yesterday");
    return d.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
}

export const listTime = (date, lang) =>
    new Date(date).toDateString() === new Date().toDateString() ? clock(date, lang) : dayLabel(date, lang);

// nickname thakle sheta, na hole naam
export const displayName = (member) => member?.nickname || member?.name;

// group-e theke ber hoye gele member list-e nei, tai sender-er naam
export const senderName = (conv, sender) => displayName(conv.members.find((m) => m._id === sender?._id) || sender);

export function chatInfo(conv, myId, { t }) {
    if (conv.isGroup) return { name: conv.name };
    const other = conv.members.find((m) => m._id !== myId);
    return { name: displayName(other) || t("unknownUser"), photo: other?.photoURL, other };
}

export function previewText(conv, { t }) {
    if (conv.previewType === "unsent") return `🚫 ${t("unsentMessage")}`;
    if (conv.previewType === "photo") return `📷 ${t("photo")}`;
    return conv.preview;
}

export function statusLine(conv, myId, lang) {
    const { t } = lang;
    const typing = conv.members.filter((m) => conv.typing.includes(m._id));
    if (typing.length) return conv.isGroup ? t("nameTyping", { name: displayName(typing[0]) }) : t("typing");
    if (conv.isGroup) return conv.members.map((m) => (m._id === myId ? t("you") : displayName(m))).join(", ");
    const { other } = chatInfo(conv, myId, lang);
    if (other?.online) return t("online");
    if (other?.lastSeen) return t("lastSeen", { time: listTime(other.lastSeen, lang) });
    return other?.username ? `@${other.username}` : "";
}
