import { apiBlob } from "./api";

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

const asImage = (blob) => {
    if (!blob.type.startsWith("image/")) throw new Error("not image");
    return blob;
};

function save(href, name, newTab = false) {
    const link = document.createElement("a");
    link.href = href;
    if (newTab) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    } else link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
}

// 1) browser theke sorasori  2) amader server diye (CORS atkale)  3) shesh upay: chobi notun tab-e khule dewa
export async function downloadImage(message) {
    let blob;
    try {
        const res = await fetch(message.image, { mode: "cors", credentials: "omit" });
        if (!res.ok) throw new Error("direct");
        blob = asImage(await res.blob());
    } catch (direct) {
        try {
            blob = asImage(await apiBlob(`/messages/${message._id}/download`));
        } catch (proxy) {
            console.warn("download failed:", direct?.message, proxy?.message);
            save(message.image, "", true); // tab-e khulle long-press / right-click diye save kora jay
            return;
        }
    }
    const url = URL.createObjectURL(blob);
    save(url, `KothaBarta-${message._id}.${EXT[blob.type] || "jpg"}`);
    setTimeout(() => URL.revokeObjectURL(url), 30000);
}
