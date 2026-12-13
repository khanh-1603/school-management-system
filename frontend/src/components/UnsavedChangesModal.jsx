import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function UnsavedChangesModal({
    isOpen = false,
    title = 'Bỏ thay đổi chưa lưu?',
    description = 'Bạn có thay đổi chưa lưu trong ngữ cảnh hiện tại. Tiếp tục chỉnh sửa để giữ lại dữ liệu hoặc bỏ thay đổi để chuyển sang ngữ cảnh mới.',
    continueLabel = 'Tiếp tục chỉnh sửa',
    discardLabel = 'Bỏ thay đổi',
    onContinue,
    onDiscard,
}) {
    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                onContinue?.();
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onContinue]);

    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="unsaved-changes-modal-title"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onContinue?.();
                }
            }}
        >
            <div className="bg-surface border border-border-strong rounded-md w-full max-w-md p-6 shadow-xl flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <AlertTriangle className="w-6 h-6 text-warning shrink-0" aria-hidden="true" />
                        <h2
                            id="unsaved-changes-modal-title"
                            className="font-headline text-headline-md text-text-primary"
                        >
                            {title}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onContinue}
                        aria-label="Đóng hộp thoại"
                        className="w-10 h-10 rounded flex items-center justify-center text-text-primary hover:bg-soft-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy cursor-pointer shrink-0"
                    >
                        <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                </div>

                <p className="font-body text-body-md text-text-secondary">{description}</p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-border">
                    <button
                        type="button"
                        onClick={onContinue}
                        className="h-control-height px-4 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy font-body text-body-strong transition-colors duration-state-change cursor-pointer"
                    >
                        {continueLabel}
                    </button>

                    <button
                        type="button"
                        onClick={onDiscard}
                        className="h-control-height px-4 rounded bg-danger-soft text-on-danger-soft border border-danger/30 hover:bg-danger/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-strong font-body text-body-strong transition-colors duration-state-change cursor-pointer"
                    >
                        {discardLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}