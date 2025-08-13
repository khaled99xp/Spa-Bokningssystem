export const getClientId = (): string => {
    const STORAGE_KEY = 'spa_client_id';
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing) {
        return existing;
    }
    try {
        const newId = (typeof crypto !== 'undefined' && (crypto as any).randomUUID)
            ? (crypto as any).randomUUID()
            : 'cid_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(STORAGE_KEY, newId);
        return newId;
    } catch {
        const fallbackId = 'cid_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(STORAGE_KEY, fallbackId);
        return fallbackId;
    }
};


