// Compression à l'import pour conserver les fiches dans le stockage du prototype.
export async function importProfileImage(file, kind) {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 4 * 1024 * 1024) throw new Error('Choisissez une image JPG, PNG ou WebP de 4 Mo maximum.');
    let bitmap;
    try { bitmap = await createImageBitmap(file); }
    catch { throw new Error('Cette image ne peut pas être lue. Essayez une autre image.'); }
    try {
        if (bitmap.width * bitmap.height > 40_000_000) throw new Error('Cette image est trop grande. Choisissez une version plus petite.');
        const limit = kind === 'logo' ? 400 : 1000;
        const scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        let result = canvas.toDataURL('image/webp', .8);
        if (result.length > 300_000) result = canvas.toDataURL('image/webp', .55);
        if (result.length > 400_000) throw new Error('Choisissez une image plus légère.');
        return result;
    } finally { bitmap.close(); }
}
