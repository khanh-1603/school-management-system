import { SCORE_TYPES } from '../../../constants/academicConstants';
import { isValidSchoolYear, validateScoreInput } from '../../../utils/gradeUtils';

export const FALLBACK_SCHOOL_YEARS = ['2026-2027', '2025-2026', '2024-2025'];

export function makeCellKey(studentId, scoreType) {
    return `${studentId}::${scoreType}`;
}

export function formatSavedTimestamp(date) {
    const parts = new Intl.DateTimeFormat('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).formatToParts(date);

    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return `${map.day}/${map.month}/${map.year} · ${map.hour}:${map.minute}`;
}

export function extractAvailableYears(gradeItems) {
    const yearSet = new Set();
    for (const row of gradeItems) {
        const grades = Array.isArray(row?.grades) ? row.grades : [];
        for (const g of grades) {
            if (g?.schoolYear && isValidSchoolYear(String(g.schoolYear))) {
                yearSet.add(String(g.schoolYear).trim());
            }
        }
    }

    if (yearSet.size === 0) {
        return FALLBACK_SCHOOL_YEARS;
    }

    const sorted = Array.from(yearSet).sort((a, b) => b.localeCompare(a));
    for (const fallback of FALLBACK_SCHOOL_YEARS) {
        if (!yearSet.has(fallback)) {
            sorted.push(fallback);
        }
    }
    return sorted;
}

export function buildInitialGrid(sortedRoster, gradeRows, schoolYear, term) {
    const grid = {};
    for (const student of sortedRoster) {
        const sId = String(student.id);
        for (const type of SCORE_TYPES) {
            grid[makeCellKey(sId, type)] = '';
        }
    }

    for (const row of gradeRows) {
        const sId = String(row.studentId);
        const list = Array.isArray(row.grades) ? row.grades : [];
        for (const g of list) {
            const rawType = g?.scoreType ?? g?.Scoretype;
            if (!SCORE_TYPES.includes(rawType)) {
                continue;
            }
            if (g?.schoolYear && String(g.schoolYear).trim() !== schoolYear) {
                continue;
            }
            if (g?.term && String(g.term).trim() !== term) {
                continue;
            }
            const key = makeCellKey(sId, rawType);
            if (key in grid && g?.score !== null && g?.score !== undefined) {
                grid[key] = String(g.score);
            }
        }
    }

    return grid;
}

export function validateSingleCell(rawDraft, initialVal) {
    const trimmed = String(rawDraft ?? '').trim();
    const hadInitialScore = String(initialVal ?? '').trim() !== '';

    if (trimmed === '') {
        if (hadInitialScore) {
            return { valid: false, isDirty: true, numericValue: null, error: 'Không được xóa điểm đã có' };
        }
        return { valid: true, isDirty: false, numericValue: null, error: '' };
    }

    const res = validateScoreInput(trimmed);
    if (!res.valid) {
        let shortError = 'Sai định dạng';
        if (res.error.includes('0 đến 10')) {
            shortError = 'Ngoài 0–10';
        } else if (res.error.includes('2 chữ số')) {
            shortError = 'Tối đa 2 số thập phân';
        }
        return { valid: false, isDirty: true, numericValue: null, error: shortError };
    }

    const initialNum = hadInitialScore ? Number(initialVal) : null;
    const isSame = hadInitialScore && !Number.isNaN(initialNum) && initialNum === res.value;

    return { valid: true, isDirty: !isSame, numericValue: res.value, error: '' };
}