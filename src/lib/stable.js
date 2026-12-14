// notun data-te jegulo bodlayni segulor puron object-i rakhi, jate React kichu re-render na kore
export function stable(prev, next, key = "_id") {
    const old = new Map(prev.map((item) => [item[key], item]));
    let same = prev.length === next.length;
    const merged = next.map((item, i) => {
        const before = old.get(item[key]);
        const keep = before && JSON.stringify(before) === JSON.stringify(item);
        if (!keep || prev[i] !== before) same = false;
        return keep ? before : item;
    });
    return same ? prev : merged;
}
