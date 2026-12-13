import { api } from './api';

export async function getTeacherClasses({ signal } = {}) {
    const data = await api.get('/teacher/classes', {
        signal,
    });

    return {
        items: Array.isArray(data?.items) ? data.items : [],
    };
}

export async function getClassStudents(classId, { signal } = {}) {
    const data = await api.get(`/classes/${encodeURIComponent(classId)}/students`, {
        signal,
    });

    return {
        items: Array.isArray(data?.items) ? data.items : [],
    };
}