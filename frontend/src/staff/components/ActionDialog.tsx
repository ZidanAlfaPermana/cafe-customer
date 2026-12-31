import { useEffect, type ReactNode } from 'react'

export type DialogVariant = 'success' | 'error' | 'warning' | 'info' | 'confirm'

type ActionDialogProps = {
    open: boolean
    variant?: DialogVariant
    title: string
    description?: string
    confirmText?: string
    cancelText?: string
    showCancel?: boolean
    destructive?: boolean
    loading?: boolean
    onConfirm?: () => void
    onClose: () => void
    children?: ReactNode
}

const VARIANT_CONFIG: Record<
    DialogVariant,
    {
        iconBg: string
        iconColor: string
        buttonClass: string
        defaultConfirm: string
        defaultShowCancel: boolean
    }
> = {
    success: {
        iconBg: 'bg-emerald-100',
        iconColor: 'text-emerald-700',
        buttonClass: 'bg-emerald-700 text-white hover:bg-emerald-800',
        defaultConfirm: 'Oke',
        defaultShowCancel: false,
    },
    error: {
        iconBg: 'bg-red-100',
        iconColor: 'text-red-700',
        buttonClass: 'bg-red-700 text-white hover:bg-red-800',
        defaultConfirm: 'Tutup',
        defaultShowCancel: false,
    },
    warning: {
        iconBg: 'bg-amber-100',
        iconColor: 'text-amber-700',
        buttonClass: 'bg-amber-600 text-white hover:bg-amber-700',
        defaultConfirm: 'Mengerti',
        defaultShowCancel: true,
    },
    info: {
        iconBg: 'bg-[#fbe0c3]/70',
        iconColor: 'text-[#603a1f]',
        buttonClass: 'bg-[#603a1f] text-white hover:bg-[#4b2d18]',
        defaultConfirm: 'Oke',
        defaultShowCancel: false,
    },
    confirm: {
        iconBg: 'bg-[#fbe0c3]/70',
        iconColor: 'text-[#603a1f]',
        buttonClass: 'bg-[#603a1f] text-white hover:bg-[#4b2d18]',
        defaultConfirm: 'Ya, lanjutkan',
        defaultShowCancel: true,
    },
}

function VariantIcon({ variant }: { variant: DialogVariant }) {
    if (variant === 'success') {
        return (
            <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
        )
    }

    if (variant === 'error') {
        return (
            <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" x2="9" y1="9" y2="15" />
                <line x1="9" x2="15" y1="9" y2="15" />
            </svg>
        )
    }

    if (variant === 'warning') {
        return (
            <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                <path d="M12 9v4" />
                <path d="M12 17h.01" />
            </svg>
        )
    }

    if (variant === 'confirm') {
        return (
            <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
            </svg>
        )
    }

    return (
        <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
        </svg>
    )
}

export default function ActionDialog({
                                         open,
                                         variant = 'info',
                                         title,
                                         description,
                                         confirmText,
                                         cancelText = 'Batal',
                                         showCancel,
                                         destructive = false,
                                         loading = false,
                                         onConfirm,
                                         onClose,
                                         children,
                                     }: ActionDialogProps) {
    useEffect(() => {
        if (!open) return

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape' && !loading) {
                onClose()
            }
        }

        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [open, loading, onClose])

    if (!open) return null

    const config = VARIANT_CONFIG[variant]
    const shouldShowCancel = showCancel ?? config.defaultShowCancel
    const finalConfirmText = confirmText ?? config.defaultConfirm
    const confirmButtonClass = destructive
        ? 'bg-red-700 text-white hover:bg-red-800'
        : config.buttonClass
    const iconBgClass = destructive ? 'bg-red-100' : config.iconBg
    const iconColorClass = destructive ? 'text-red-700' : config.iconColor

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
            onClick={() => {
                if (!loading) onClose()
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="action-dialog-title"
                aria-describedby={description ? 'action-dialog-desc' : undefined}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-t-3xl border border-stone-200 bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                        <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBgClass} ${iconColorClass}`}
                        >
                            <VariantIcon variant={variant} />
                        </div>

                        <div className="min-w-0 pt-0.5">
                            <h2
                                id="action-dialog-title"
                                className="text-base font-bold text-stone-900"
                            >
                                {title}
                            </h2>
                            {description && (
                                <p
                                    id="action-dialog-desc"
                                    className="mt-1 text-sm leading-relaxed text-stone-600"
                                >
                                    {description}
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700 disabled:opacity-50"
                    >
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M18 6 6 18" />
                            <path d="m6 6 12 12" />
                        </svg>
                    </button>
                </div>

                {children && <div className="mt-4">{children}</div>}

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    {shouldShowCancel && (
                        <button
                            type="button"
                            disabled={loading}
                            onClick={onClose}
                            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                        >
                            {cancelText}
                        </button>
                    )}

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                            if (onConfirm) {
                                onConfirm()
                            } else {
                                onClose()
                            }
                        }}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${confirmButtonClass}`}
                    >
                        {loading && (
                            <svg
                                className="h-4 w-4 animate-spin"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                aria-hidden="true"
                            >
                                <circle
                                    cx="12"
                                    cy="12"
                                    r="9"
                                    className="opacity-25"
                                />
                                <path
                                    d="M21 12a9 9 0 0 0-9-9"
                                    strokeLinecap="round"
                                />
                            </svg>
                        )}
                        <span>{loading ? 'Memproses...' : finalConfirmText}</span>
                    </button>
                </div>
            </div>
        </div>
    )
}