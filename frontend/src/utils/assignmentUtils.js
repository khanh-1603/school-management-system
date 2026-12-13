export function groupAssignmentsByClass(items) {
    const map = new Map();

    for (const item of items) {
        const classId = String(item.classId);
        if (!map.has(classId)) {
            map.set(classId, {
                classId,
                className: item.className,
                classCode: item.classCode || '',
                isHomeroom: Boolean(item.isHomeroom),
                subjects: [],
            });
        }

        const group = map.get(classId);
        if (item.isHomeroom) {
            group.isHomeroom = true;
        }

        if (item.subjectId != null && item.subjectName) {
            const subjectId = String(item.subjectId);
            const exists = group.subjects.some((s) => s.subjectId === subjectId);
            if (!exists) {
                group.subjects.push({
                    subjectId,
                    subjectName: item.subjectName,
                });
            }
        }
    }

    return Array.from(map.values());
}