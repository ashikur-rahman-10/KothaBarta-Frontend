// Limit: chobi 1 MB-er beshi hole-i shudhu choto kora hoy, nahole original-i jay (kono re-compress nei)
export const MAX_BYTES = 1_000_000;
const KEEP_TYPES = ["image/jpeg", "image/png", "image/webp"]; // server ei type gulo nei

const toDataUrl = (blob) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("invalid_image"));
        reader.readAsDataURL(blob);
    });

const toBlob = (canvas, quality) => new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));

export async function compressImage(file) {
    if (!file.type.startsWith("image/")) throw new Error("image_only");
    const bitmap = await createImageBitmap(file).catch(() => {
        throw new Error("invalid_image");
    });

    // 1 MB-er moddhe: ekdom original quality, kono change nei
    if (file.size <= MAX_BYTES && KEEP_TYPES.includes(file.type)) {
        const result = { dataUrl: await toDataUrl(file), width: bitmap.width, height: bitmap.height };
        bitmap.close?.();
        return result;
    }

    // 1 MB-er beshi: age shudhu quality komai (size thik rekhe); na hole tobei dhire dhire size komai
    let scale = 1;
    for (let attempt = 0; attempt < 12; attempt++) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.fillStyle = "#fff"; // JPEG-te transparency nei
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

        // quality 0.6 theke 0.92-er moddhe sobcheye bhalo je 1 MB-er moddhe ashe (binary search)
        let lo = 0.6;
        let hi = 0.92;
        let best = null;
        const top = await toBlob(canvas, hi);
        if (top && top.size <= MAX_BYTES) best = top;
        else {
            const low = await toBlob(canvas, lo);
            if (low && low.size <= MAX_BYTES) {
                best = low;
                for (let i = 0; i < 5; i++) {
                    const mid = (lo + hi) / 2;
                    const blob = await toBlob(canvas, mid);
                    if (blob && blob.size <= MAX_BYTES) {
                        best = blob;
                        lo = mid;
                    } else hi = mid;
                }
            }
        }
        if (best) {
            bitmap.close?.();
            return { dataUrl: await toDataUrl(best), width: canvas.width, height: canvas.height };
        }
        scale *= 0.85;
    }
    bitmap.close?.();
    throw new Error("image_too_big");
}
