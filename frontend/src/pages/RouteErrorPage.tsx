import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router-dom'

type ErrorContent = {
    code?: string
    title: string
    description: string
    tone: 'amber' | 'red' | 'coffee'
}

function getSafeErrorContent(error: unknown): ErrorContent {
    if (!error) {
        return {
            code: '404',
            title: 'Halaman tidak ditemukan',
            description:
                'Alamat yang kamu buka tidak tersedia atau mungkin sudah dipindahkan.',
            tone: 'coffee',
        }
    }

    if (isRouteErrorResponse(error)) {
        if (error.status === 404) {
            return {
                code: '404',
                title: 'Halaman tidak ditemukan',
                description:
                    'Alamat yang kamu buka tidak tersedia atau mungkin sudah dipindahkan.',
                tone: 'coffee',
            }
        }

        if (error.status === 401 || error.status === 403) {
            return {
                title: 'Akses ditolak',
                description:
                    'Kamu tidak memiliki izin untuk membuka halaman ini. Silakan login kembali atau hubungi pengelola.',
                tone: 'amber',
            }
        }

        if (error.status >= 400 && error.status < 500) {
            return {
                title: 'Permintaan tidak dapat diproses',
                description:
                    'Periksa kembali alamat atau data yang dimasukkan lalu coba lagi.',
                tone: 'amber',
            }
        }
    }

    return {
        title: 'Terjadi gangguan pada layanan',
        description:
            'Sistem sedang mengalami kendala sementara. Silakan coba lagi beberapa saat lagi.',
        tone: 'red',
    }
}

function getToneClasses(tone: ErrorContent['tone']) {
    if (tone === 'red') {
        return 'bg-red-50 text-red-600 ring-red-50/70'
    }
    if (tone === 'amber') {
        return 'bg-amber-50 text-amber-700 ring-amber-50/70'
    }
    return 'bg-[#fbe0c3]/60 text-[#603a1f] ring-[#fbe0c3]/30'
}

export default function RouteErrorPage() {
    const error = useRouteError()
    const navigate = useNavigate()
    const content = getSafeErrorContent(error)

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#f6f4f5] px-4 py-10 text-stone-900">
            <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-sm sm:p-8">
                <div
                    className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ring-8 ${getToneClasses(content.tone)}`}
                >
                    {content.code === '404' ? (
                        <svg
                            className="h-8 w-8"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.3-4.3" />
                            <path d="m8 8 6 6" />
                            <path d="m14 8-6 6" />
                        </svg>
                    ) : (
                        <svg
                            className="h-8 w-8"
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
                    )}
                </div>

                {content.code && (
                    <p className="mt-5 text-xs font-bold tracking-widest text-[#603a1f]">
                        KODE {content.code}
                    </p>
                )}

                <h1
                    className={`${content.code ? 'mt-1.5' : 'mt-5'} text-xl font-bold tracking-tight text-stone-900`}
                >
                    {content.title}
                </h1>

                <p className="mt-2 text-sm leading-relaxed text-stone-500">
                    {content.description}
                </p>

                <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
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
                            <path d="m15 18-6-6 6-6" />
                        </svg>
                        <span>Kembali</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/', { replace: true })}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#603a1f] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#4b2d18]"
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
                            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                            <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                        <span>Ke Beranda</span>
                    </button>
                </div>

                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-stone-500 transition-colors hover:text-[#603a1f]"
                >
                    <svg
                        className="h-3.5 w-3.5"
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
                    <span>Muat ulang halaman</span>
                </button>
            </div>
        </div>
    )
}