// frontend/unlighthouse.config.ts
const admin = [
    '/login',
    '/admin/users',
    '/admin/classes',
    '/admin/students',
    '/admin/parent-students',
    '/admin/teaching-assignments',
    '/admin/audit-logs',
];

const teacher = [
    '/login',
    '/teacher/classes',
    '/teacher/students?classId=1',
    '/teacher/grades?classId=1&subjectId=9',
    '/teacher/attendance?classId=1',
    '/teacher/leave-requests?classId=1',
    '/teacher/announcements?classId=1',
];

const parent = [
    '/login',
    '/parent/students?studentId=1',
    '/parent/grades?studentId=1',
    '/parent/attendance?studentId=1',
    '/parent/leave-requests?studentId=1',
    '/parent/timetable?studentId=1',
    '/parent/announcements?studentId=1',
];

export default {
    site: 'http://localhost:5173',
    // Truyền thẳng danh sách URL cần quét (thay cho scanner.include)
    urls: parent,
    scanner: {
        crawler: false,
        robotsTxt: false,
        device: 'desktop',
    },
    cookies: [
        {
            name: 'SCSID',
            value: '13A4008963A2FE0783F8BBA8DF7C3EE8',
            domain: 'localhost',
            path: '/',
        },
    ],
    lighthouseOptions: {
        formFactor: 'desktop',
    },
};