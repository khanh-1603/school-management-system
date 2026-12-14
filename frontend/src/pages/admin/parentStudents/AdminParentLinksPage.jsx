import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../app/AuthContext';
import {
    ForbiddenScreen,
    LoadingStateScreen,
    NetworkErrorScreen,
    StatusStateCard,
} from '../../../components/status';
import { handleLayoutFetchError } from '../../../layouts/layoutErrorHandler';
import {
    createParentStudentLink,
    deleteParentStudentLink,
    getAdminParentStudents,
} from '../../../services/parentStudentService';
import { getAdminStudents } from '../../../services/studentService';
import { getUsers } from '../../../services/userService';
import AdminParentLinksView from './AdminParentLinksView';

const LINK_COLUMNS = ['Phụ huynh', 'Học sinh', 'Quan hệ', 'Thao tác'];

function formatRelationshipLabel(rawRelation) {
    if (!rawRelation) return 'Phụ huynh';
    const upper = String(rawRelation).trim().toUpperCase();
    if (upper === 'GUARDIAN' || upper === 'NGƯỜI GIÁM HỘ') return 'Người giám hộ';
    if (upper === 'PARENT' || upper === 'PHỤ HUYNH') return 'Phụ huynh';
    return String(rawRelation).trim();
}

export default function AdminParentLinksPage() {
    const navigate = useNavigate();
    const { user, onSwitchAccount } = useOutletContext() || {};
    const { clearSession } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();

    const parentFilter = searchParams.get('parentId') || '';
    const studentFilter = searchParams.get('studentId') || '';

    const [links, setLinks] = useState([]);
    const [parents, setParents] = useState([]);
    const [students, setStudents] = useState([]);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [isRefetching, setIsRefetching] = useState(false);
    const [error, setError] = useState(null);
    const [reloadTick, setReloadTick] = useState(0);

    const [activeModal, setActiveModal] = useState(null);
    const [selectedLink, setSelectedLink] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const hasLoadedOnceRef = useRef(false);
    const refetch = useCallback(() => setReloadTick((n) => n + 1), []);

    useEffect(() => {
        const controller = new AbortController();
        setError(null);
        if (!hasLoadedOnceRef.current) setIsInitialLoading(true);
        else setIsRefetching(true);

        Promise.all([
            getAdminParentStudents(
                { parentId: parentFilter, studentId: studentFilter },
                { signal: controller.signal }
            ),
            getUsers({ role: 'PARENT' }, { signal: controller.signal }),
            getAdminStudents({}, { signal: controller.signal }),
        ])
            .then(([linkRes, parentRes, studentRes]) => {
                if (controller.signal.aborted) return;
                const pickItems = (res) =>
                    Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];

                setLinks(pickItems(linkRes));
                setParents(pickItems(parentRes));
                setStudents(pickItems(studentRes));
                hasLoadedOnceRef.current = true;
            })
            .catch((err) => {
                handleLayoutFetchError(err, { signal: controller.signal, clearSession, setError });
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsInitialLoading(false);
                    setIsRefetching(false);
                }
            });

        return () => controller.abort();
    }, [parentFilter, studentFilter, reloadTick, clearSession]);

    const parentMap = useMemo(() => {
        const map = new Map();
        parents.forEach((p) => {
            if (p?.id != null) map.set(String(p.id), p);
        });
        return map;
    }, [parents]);

    const studentMap = useMemo(() => {
        const map = new Map();
        students.forEach((s) => {
            if (s?.id != null) map.set(String(s.id), s);
        });
        return map;
    }, [students]);

    const normalizedLinks = useMemo(
        () =>
            links.map((item) => {
                const pId = item.parentId != null ? String(item.parentId) : '';
                const sId = item.studentId != null ? String(item.studentId) : '';
                const parentInfo = pId ? parentMap.get(pId) : null;
                const studentInfo = sId ? studentMap.get(sId) : null;

                return {
                    ...item,
                    rowKey: item.id != null ? String(item.id) : `${pId}-${sId}`,
                    parentId: pId,
                    parentName: item.parentName || parentInfo?.fullName || '—',
                    parentEmail: item.parentEmail || parentInfo?.email || '—',
                    studentId: sId,
                    studentName: item.studentName || studentInfo?.fullName || '—',
                    studentCode: item.studentCode || studentInfo?.studentCode || '—',
                    className:
                        item.className ||
                        item.classCode ||
                        studentInfo?.classCode ||
                        studentInfo?.className ||
                        '',
                    relationshipLabel: formatRelationshipLabel(item.relationship),
                };
            }),
        [links, parentMap, studentMap]
    );

    const handleParentFilterChange = useCallback(
        (nextParentId) => {
            const next = new URLSearchParams(searchParams);
            if (nextParentId) next.set('parentId', nextParentId);
            else next.delete('parentId');
            setSearchParams(next, { replace: true });
        },
        [searchParams, setSearchParams]
    );

    const handleStudentFilterChange = useCallback(
        (nextStudentId) => {
            const next = new URLSearchParams(searchParams);
            if (nextStudentId) next.set('studentId', nextStudentId);
            else next.delete('studentId');
            setSearchParams(next, { replace: true });
        },
        [searchParams, setSearchParams]
    );

    const handleResetFilters = useCallback(() => {
        setSearchParams({}, { replace: true });
    }, [setSearchParams]);

    const handleGoHome = useCallback(() => {
        navigate('/admin/users', { replace: true });
    }, [navigate]);

    const handleCreateLink = async (payload, helpers) => {
        setIsSubmitting(true);
        try {
            await createParentStudentLink(payload);
            setActiveModal(null);
            setSelectedLink(null);
            setToastMessage('Đã tạo liên kết phụ huynh.');
            refetch();
        } catch (err) {
            const code = err?.code || err?.error?.code;
            if (err?.status === 409 || code === 'CONFLICT') {
                // Phân biệt trùng đúng cặp hay học sinh đã gắn với phụ huynh khác
                const samePair = normalizedLinks.find(
                    (l) =>
                        l.parentId === String(payload.parentId) &&
                        l.studentId === String(payload.studentId)
                );
                const sameStudent = normalizedLinks.find(
                    (l) => l.studentId === String(payload.studentId)
                );

                let message = err?.message || err?.error?.message;
                if (samePair) {
                    const codeText = samePair.studentCode ? ` (${samePair.studentCode})` : '';
                    message = `Phụ huynh ${samePair.parentName} đã được liên kết với học sinh ${samePair.studentName}${codeText}. Vui lòng chọn phụ huynh hoặc học sinh khác.`;
                } else if (sameStudent) {
                    const codeText = sameStudent.studentCode ? ` (${sameStudent.studentCode})` : '';
                    message = `Học sinh ${sameStudent.studentName}${codeText} hiện đã được liên kết với phụ huynh ${sameStudent.parentName}. Vui lòng chọn học sinh khác hoặc gỡ liên kết cũ trước.`;
                } else if (!message) {
                    message =
                        'Liên kết đã tồn tại hoặc học sinh này đã được gắn với phụ huynh khác. Vui lòng kiểm tra lại.';
                }

                helpers?.setConflictDetails?.({ message });
            } else if (err?.status === 401 || code === 'UNAUTHENTICATED') {
                clearSession?.();
            } else {
                helpers?.setFormError?.(
                    err?.message || err?.error?.message || 'Không thể tạo liên kết. Vui lòng thử lại.'
                );
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleConfirmRemove = async (helpers) => {
        if (!selectedLink) return;
        setIsSubmitting(true);
        try {
            await deleteParentStudentLink(selectedLink.parentId, selectedLink.studentId);
            setActiveModal(null);
            setSelectedLink(null);
            setToastMessage('Đã gỡ liên kết phụ huynh.');
            refetch();
        } catch (err) {
            const code = err?.code || err?.error?.code;
            if (err?.status === 401 || code === 'UNAUTHENTICATED') {
                clearSession?.();
            } else {
                helpers?.setFormError?.(
                    err?.message || err?.error?.message || 'Không thể gỡ liên kết. Vui lòng thử lại.'
                );
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const errKind = error?.kind || error?.type;
    if (errKind === 'forbidden') {
        return (
            <ForbiddenScreen
                userRole="Quản trị viên"
                userName={user?.fullName || 'Quản trị viên'}
                targetArea="Liên kết phụ huynh"
                onGoHome={handleGoHome}
                onSwitchAccount={onSwitchAccount}
            />
        );
    }
    if (errKind === 'not_found') {
        return (
            <StatusStateCard
                variant="warning"
                title={error.message || 'Không tìm thấy dữ liệu liên kết phụ huynh.'}
            />
        );
    }
    if (errKind === 'network' || errKind === 'server') {
        return <NetworkErrorScreen onRetry={refetch} onGoHome={handleGoHome} />;
    }
    if (isInitialLoading) {
        return (
            <LoadingStateScreen
                title="Liên kết phụ huynh"
                description="Đang tải danh sách liên kết phụ huynh – học sinh..."
                columns={LINK_COLUMNS}
                rowsCount={5}
                showKpis={false}
            />
        );
    }

    return (
        <AdminParentLinksView
            links={normalizedLinks}
            parents={parents}
            students={students}
            parentFilter={parentFilter}
            studentFilter={studentFilter}
            onParentFilterChange={handleParentFilterChange}
            onStudentFilterChange={handleStudentFilterChange}
            onResetFilters={handleResetFilters}
            onReload={refetch}
            isRefetching={isRefetching}
            toastMessage={toastMessage}
            onClearToast={() => setToastMessage('')}
            activeModal={activeModal}
            selectedLink={selectedLink}
            isSubmitting={isSubmitting}
            onOpenCreate={() => {
                setSelectedLink(null);
                setActiveModal('create');
            }}
            onOpenRemove={(item) => {
                setSelectedLink(item);
                setActiveModal('remove');
            }}
            onCloseModal={() => {
                if (!isSubmitting) {
                    setActiveModal(null);
                    setSelectedLink(null);
                }
            }}
            onCreate={handleCreateLink}
            onConfirmRemove={handleConfirmRemove}
        />
    );
}