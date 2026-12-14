export const canNotify = () => "Notification" in window && Notification.permission === "granted";

// service worker thakle seta diye (mobile Chrome-e `new Notification` cholena), na hole shorashori
export async function showNotification({ title, body, tag, id }, onOpen) {
    const options = { body, tag, icon: "/icon-192.png", badge: "/favicon-32.png", data: { id } };
    const reg = await navigator.serviceWorker?.getRegistration?.().catch(() => null);
    if (reg) return reg.showNotification(title, options);
    const n = new Notification(title, options);
    n.onclick = () => {
        window.focus();
        onOpen?.(id);
        n.close();
    };
}
