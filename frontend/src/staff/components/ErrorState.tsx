type ErrorStateProps = {
    title?: string
    description?: string
    error?: unknown
    onRetry?: () => void
    retrying?: boolean
    retryText?: string
    showReload?: boolean
    fullScreen?: boolean
    className?: string
}

function getErrorMessage(error: unknown) {
    if (error instanceof Error) return error.message
    if (typeof error === 'string') return error
    return ''
}

export default function ErrorState({
                                       title = 'Gagal memuat data',
                                       description = 'Tidak bisa mengambil data saat ini. Pastikan koneksi lancar lalu coba muat ulang.',
                                       error,
                                       onRetry,
                                       retrying = false,
                                       retryText = 'Coba lagi',
                                       showReload = true,
                                       fullScreen = false,
                                       className = '',
                                   }: ErrorStateProps) {
    const message = getErrorMessage(error)

    const card = (
        <div
            role="alert"
            className={`flex items-center justify-center rounded-2xl border border-stone-200 bg-white px-6 py-12 shadow-xs ${
                fullScreen ? 'w-full max-w-md rounded-3xl p-7 sm:p-8' : 'min-h-[360px]'
            } ${className}`}
        >
            <div className="flex max-w-sm flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-8 ring-red-50/60">
                    <svg
                        className="h-7 w-7"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M12 9v4" />
                        <path d="M12 17h.01" />
                        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                    </svg>
                </div>

                <h2 className="mt-5 text-base font-bold text-stone-900">
                    {title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-500">
                    {description}
                </p>

                {message && (
                    <p className="mt-3 w-full truncate rounded-lg border border-red-100 bg-red-50/60 px-3 py-1.5 text-xs font-medium text-red-700">
                        {message}
                    </p>
                )}

                {(onRetry || showReload) && (
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                        {onRetry && (
                            <button
                                type="button"
                                disabled={retrying}
                                onClick={onRetry}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#603a1f] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#4b2d18] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <svg
                                    className={`h-4 w-4 ${retrying ? 'animate-spin' : ''}`}
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                                    <path d="M3 3v5h5" />
                                    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                                    <path d="M16 16h5v5" />
                                </svg>
                                <span>{retrying ? 'Memuat ulang...' : retryText}</span>
                            </button>
                        )}

                        {showReload && (
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
                            >
                                <span>Muat ulang halaman</span>
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    )

    if (fullScreen) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f8f3eb] px-4 py-10">
                {card}
            </div>
        )
    }

    return card
}