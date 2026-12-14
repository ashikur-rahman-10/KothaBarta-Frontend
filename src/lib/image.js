// upload-er age browser-ei image choto kora hoy (max 1280px, JPEG)
export async function compressImage(file) {
    if (!file.type.startsWith("image/")) throw new Error("image_only");
    const bitmap = await createImageBitmap(file).catch(() => {
        throw new Error("invalid_image");
    });
    let size = 1280;
    let quality = 0.8;
    for (let i = 0; i < 6; i++) {
        const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        if (dataUrl.length < 900_000) return { dataUrl, width: canvas.width, height: canvas.height };
        size *= 0.8;
        quality -= 0.08;
    }
    throw new Error("image_too_big");
}
