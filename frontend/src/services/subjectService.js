import { api } from './api';

export async function getSubjects({ signal } = {}) {
    const data = await api.get('/subjects', {
        signal,
    });

    return {
        items: Array.isArray(data?.items) ? data.items : [],
    };
}