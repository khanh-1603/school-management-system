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
import { listAuditLogs } from '../../../services/auditService';
import { getUsers } from '../../../services/userService';
import AdminAuditLogsView from './AuditLogsView';

const AUDIT_COLUMNS = [
  'Người thực hiện',
  'Hành động',
  'Đối tượng',
  'ID đối tượng',
  'Thời điểm',
  'Thao tác',
];

/**
 * Trang quản lý `A-07 · Nhật ký hệ thống` (Quản trị viên).
 *
 * @returns {import('react').JSX.Element} Giao diện nhật ký kiểm toán.
 */
export default function AdminAuditLogsPage() {
  const navigate = useNavigate();
  const { user, onSwitchAccount } = useOutletContext() || {};
  const { clearSession } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const appliedFilters = useMemo(
    () => ({
      action: searchParams.get('action') || '',
      entityType: searchParams.get('entityType') || '',
      from: searchParams.get('from') || '',
      to: searchParams.get('to') || '',
    }),
    [searchParams]
  );

  const [draftFilters, setDraftFilters] = useState(appliedFilters);
  const [filterValidationError, setFilterValidationError] = useState('');
  const [rawItems, setRawItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [selectedLogId, setSelectedLogId] = useState(null);

  const hasLoadedOnceRef = useRef(false);
  const refetch = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    setDraftFilters(appliedFilters);
  }, [appliedFilters]);

  useEffect(() => {
    const controller = new AbortController();
    setError(null);
    if (!hasLoadedOnceRef.current) setIsInitialLoading(true);
    else setIsRefetching(true);

    Promise.all([
      listAuditLogs(appliedFilters, { signal: controller.signal }),
      getUsers({}, { signal: controller.signal }).catch(() => ({ items: [] })),
    ])
      .then(([logRes, userRes]) => {
        if (controller.signal.aborted) return;
        const pickItems = (res) =>
          Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];

        setRawItems(pickItems(logRes));
        setUsers(pickItems(userRes));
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
  }, [appliedFilters, reloadTick, clearSession]);

  // Ánh xạ actorId sang thông tin tài khoản thực tế
  const userMap = useMemo(() => {
    const map = new Map();
    users.forEach((u) => {
      if (u?.id != null) map.set(String(u.id), u);
    });
    return map;
  }, [users]);

  const items = useMemo(
    () =>
      rawItems.map((log) => {
        const actorKey = log?.actorId != null ? String(log.actorId) : '';
        const actorUser = actorKey ? userMap.get(actorKey) : null;
        return {
          ...log,
          actorName:
            log.actorName ||
            actorUser?.fullName ||
            (actorKey ? `Tài khoản #${actorKey}` : 'Hệ thống'),
          actorEmail: log.actorEmail || actorUser?.email || '',
        };
      }),
    [rawItems, userMap]
  );

  const selectedLog = useMemo(
    () => items.find((item) => String(item.id) === String(selectedLogId)) || null,
    [items, selectedLogId]
  );

  const hasActiveFilters = Boolean(
    appliedFilters.action || appliedFilters.entityType || appliedFilters.from || appliedFilters.to
  );

  const handleChangeDraftFilter = useCallback((field, value) => {
    setFilterValidationError('');
    setDraftFilters((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleApplyFilters = useCallback(
    (event) => {
      event?.preventDefault();
      if (draftFilters.from && draftFilters.to && draftFilters.from > draftFilters.to) {
        setFilterValidationError('Ngày bắt đầu không được lớn hơn ngày kết thúc.');
        return;
      }

      setFilterValidationError('');
      const next = new URLSearchParams();
      if (draftFilters.action) next.set('action', draftFilters.action);
      if (draftFilters.entityType) next.set('entityType', draftFilters.entityType);
      if (draftFilters.from) next.set('from', draftFilters.from);
      if (draftFilters.to) next.set('to', draftFilters.to);
      setSearchParams(next, { replace: true });
    },
    [draftFilters, setSearchParams]
  );

  const handleResetFilters = useCallback(() => {
    setFilterValidationError('');
    setDraftFilters({ action: '', entityType: '', from: '', to: '' });
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const handleGoHome = useCallback(() => {
    navigate('/admin/users', { replace: true });
  }, [navigate]);

  const errKind = error?.kind || error?.type;
  if (errKind === 'forbidden') {
    return (
      <ForbiddenScreen
        userRole="Quản trị viên"
        userName={user?.fullName || 'Quản trị viên'}
        targetArea="Nhật ký hệ thống"
        onGoHome={handleGoHome}
        onSwitchAccount={onSwitchAccount}
      />
    );
  }
  if (errKind === 'not_found') {
    return (
      <StatusStateCard
        variant="warning"
        title={error.message || 'Không tìm thấy dữ liệu nhật ký hệ thống.'}
      />
    );
  }
  if (errKind === 'network' || errKind === 'server') {
    return <NetworkErrorScreen onRetry={refetch} onGoHome={handleGoHome} />;
  }
  if (isInitialLoading) {
    return (
      <LoadingStateScreen
        title="Nhật ký hệ thống"
        description="Đang tải lịch sử thay đổi dữ liệu và thao tác quản trị..."
        columns={AUDIT_COLUMNS}
        rowsCount={6}
        showKpis={false}
      />
    );
  }

  return (
    <AdminAuditLogsView
      draftFilters={draftFilters}
      hasActiveFilters={hasActiveFilters}
      filterValidationError={filterValidationError}
      items={items}
      isRefetching={isRefetching}
      selectedLog={selectedLog}
      onChangeDraftFilter={handleChangeDraftFilter}
      onApplyFilters={handleApplyFilters}
      onResetFilters={handleResetFilters}
      onReload={refetch}
      onOpenDetail={(log) => setSelectedLogId(log?.id ?? null)}
      onCloseDetail={() => setSelectedLogId(null)}
    />
  );
}