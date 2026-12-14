import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';

// Chuẩn hóa chuỗi tiếng Việt không dấu để lọc nhanh
function normalizeText(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
}

export default function SearchableSelect({
    options = [],
    value = '',
    onChange,
    placeholder = '-- Chọn --',
    emptyOptionLabel = '',
    disabled = false,
    hasError = false,
    ariaInvalid,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [query, setQuery] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const lastPointerTypeRef = useRef('mouse');

    const selectedOption = useMemo(
        () => options.find((opt) => String(opt.value) === String(value)) || null,
        [options, value]
    );

    const selectedDisplay = useMemo(() => {
        if (!selectedOption) return '';
        return selectedOption.sublabel
            ? `${selectedOption.label} · ${selectedOption.sublabel}`
            : selectedOption.label;
    }, [selectedOption]);

    // Lọc danh sách theo từ khóa đang gõ
    const filteredOptions = useMemo(() => {
        const keyword = normalizeText(query);
        if (!isEditing || !keyword) return options;
        return options.filter((opt) => {
            const target = normalizeText(
                `${opt.label || ''} ${opt.sublabel || ''} ${opt.searchText || ''}`
            );
            return target.includes(keyword);
        });
    }, [options, query, isEditing]);

    // Đóng dropdown khi click ra ngoài
    useEffect(() => {
        if (!isOpen) return undefined;
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
                setIsEditing(false);
                setQuery('');
                inputRef.current?.blur();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const selectValue = (nextValue) => {
        onChange?.(nextValue);
        setIsOpen(false);
        setIsEditing(false);
        setQuery('');
        inputRef.current?.blur();
    };

    const enableTyping = (initialText = '') => {
        setIsEditing(true);
        setQuery(initialText);
        setHighlightedIndex(0);
        requestAnimationFrame(() => {
            if (inputRef.current) {
                inputRef.current.focus();
                if (initialText) inputRef.current.select();
            }
        });
    };

    const handleInputClick = () => {
        if (disabled) return;
        const isTouch = lastPointerTypeRef.current === 'touch';

        if (!isOpen) {
            setIsOpen(true);
            setHighlightedIndex(0);
            if (isTouch) {
                // Mobile: chạm lần 1 mở danh sách, chưa bật bàn phím
                setIsEditing(false);
                inputRef.current?.blur();
            } else {
                // Desktop: mở danh sách và cho phép gõ ngay
                enableTyping(selectedDisplay);
            }
            return;
        }

        // Mobile: đang mở danh sách mà chạm lần 2 vào ô thì bật bàn phím để gõ
        if (!isEditing) {
            enableTyping(selectedDisplay);
        }
    };

    // Xóa sạch chữ và lựa chọn, bỏ focus để không còn dấu |
    const handleClear = (e) => {
        e.stopPropagation();
        if (disabled) return;
        setQuery('');
        setIsEditing(false);
        setHighlightedIndex(0);
        inputRef.current?.blur();
        if (value) {
            onChange?.('');
        }
    };

    const handleKeyDown = (e) => {
        if (disabled) return;

        if (e.key === 'Escape') {
            if (isOpen) {
                e.stopPropagation();
                setIsOpen(false);
                setIsEditing(false);
                setQuery('');
                inputRef.current?.blur();
            }
            return;
        }

        if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
            e.preventDefault();
            setIsOpen(true);
            enableTyping(selectedDisplay);
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                filteredOptions.length > 0 ? (prev + 1) % filteredOptions.length : 0
            );
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                filteredOptions.length > 0
                    ? (prev - 1 + filteredOptions.length) % filteredOptions.length
                    : 0
            );
        } else if (e.key === 'Enter' && isOpen) {
            e.preventDefault();
            const target = filteredOptions[highlightedIndex];
            if (target) selectValue(String(target.value));
        }
    };

    const inputValue = isEditing ? query : selectedDisplay;
    const showClearButton = !disabled && Boolean(inputValue);
    const dynamicPlaceholder =
        isOpen && !isEditing ? 'Chạm để gõ tìm kiếm...' : emptyOptionLabel || placeholder;

    return (
        <div ref={containerRef} className="relative w-full">
            <div
                className={`h-control-height px-3.5 rounded bg-surface flex items-center gap-2 transition-colors duration-state-change ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${hasError
                        ? 'border-2 border-danger'
                        : isOpen
                            ? 'border-2 border-primary-navy'
                            : 'border border-border-strong hover:border-primary-navy/60'
                    }`}
            >
                {/* Icon kính lúp báo hiệu gõ tìm được khi mở danh sách */}
                {isOpen && <Search className="w-4 h-4 text-primary-blue shrink-0" />}

                <input
                    ref={inputRef}
                    type="text"
                    role="combobox"
                    disabled={disabled}
                    readOnly={!isEditing}
                    aria-expanded={isOpen}
                    aria-haspopup="listbox"
                    aria-invalid={ariaInvalid}
                    value={inputValue}
                    placeholder={dynamicPlaceholder}
                    onPointerDown={(e) => {
                        lastPointerTypeRef.current = e.pointerType || 'mouse';
                    }}
                    onClick={handleInputClick}
                    onChange={(e) => {
                        if (!isOpen) setIsOpen(true);
                        if (!isEditing) setIsEditing(true);
                        setQuery(e.target.value);
                        setHighlightedIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                    className={`w-full min-w-0 bg-transparent border-0 p-0 focus:ring-0 outline-none font-body text-body-md text-text-primary placeholder:text-text-secondary truncate ${isEditing ? 'cursor-text' : 'cursor-pointer select-none'
                        }`}
                />

                {showClearButton && (
                    <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Xóa nội dung"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={handleClear}
                        className="p-1 rounded text-text-secondary hover:bg-soft-blue hover:text-text-primary transition-colors duration-state-change cursor-pointer shrink-0"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                )}

                <button
                    type="button"
                    tabIndex={-1}
                    disabled={disabled}
                    aria-label="Mở danh sách"
                    onPointerDown={(e) => {
                        lastPointerTypeRef.current = e.pointerType || 'mouse';
                    }}
                    onClick={() => {
                        if (disabled) return;
                        if (isOpen) {
                            setIsOpen(false);
                            setIsEditing(false);
                            setQuery('');
                            inputRef.current?.blur();
                        } else {
                            setIsOpen(true);
                            setIsEditing(false);
                        }
                    }}
                    className="p-0.5 text-text-secondary hover:text-text-primary cursor-pointer shrink-0"
                >
                    <ChevronDown
                        className={`w-4 h-4 transition-transform duration-state-change ${isOpen ? 'rotate-180' : ''
                            }`}
                    />
                </button>
            </div>

            {/* Danh sách lựa chọn thả xuống */}
            {isOpen && (
                <ul
                    role="listbox"
                    className="absolute left-0 right-0 top-full mt-1 z-30 max-h-60 overflow-y-auto bg-surface border border-border-strong rounded-md shadow-lg divide-y divide-border/50"
                >
                    {emptyOptionLabel && (!isEditing || !query.trim()) && (
                        <li
                            role="option"
                            aria-selected={!value}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => selectValue('')}
                            className={`px-3.5 py-2.5 flex items-center justify-between gap-2 font-body text-body-md cursor-pointer transition-colors duration-state-change ${!value
                                    ? 'bg-soft-blue text-on-soft-blue font-semibold'
                                    : 'text-text-primary hover:bg-background'
                                }`}
                        >
                            <span>{emptyOptionLabel}</span>
                            {!value && <Check className="w-4 h-4 shrink-0" />}
                        </li>
                    )}

                    {filteredOptions.length === 0 ? (
                        <li className="px-3.5 py-4 text-center font-body text-body-md text-text-secondary">
                            Không tìm thấy kết quả phù hợp
                        </li>
                    ) : (
                        filteredOptions.map((opt, idx) => {
                            const isSelected = String(opt.value) === String(value);
                            const isHighlighted = idx === highlightedIndex;
                            return (
                                <li
                                    key={opt.value}
                                    role="option"
                                    aria-selected={isSelected}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onMouseEnter={() => setHighlightedIndex(idx)}
                                    onClick={() => selectValue(String(opt.value))}
                                    className={`px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors duration-state-change ${isSelected
                                            ? 'bg-soft-blue text-on-soft-blue'
                                            : isHighlighted
                                                ? 'bg-background text-text-primary'
                                                : 'bg-surface text-text-primary hover:bg-background'
                                        }`}
                                >
                                    <div className="min-w-0 flex flex-col">
                                        <span className="font-body text-body-strong truncate">{opt.label}</span>
                                        {opt.sublabel && (
                                            <span className="font-body text-label-sm text-text-secondary truncate">
                                                {opt.sublabel}
                                            </span>
                                        )}
                                    </div>
                                    {isSelected && <Check className="w-4 h-4 shrink-0 text-primary-blue" />}
                                </li>
                            );
                        })
                    )}
                </ul>
            )}
        </div>
    );
}