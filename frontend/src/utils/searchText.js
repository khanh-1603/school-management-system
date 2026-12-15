export function normalizeSearchText(value) {
    return String(value ?? '')
        .normalize('NFC')
        .toLowerCase()
        .trim();
}