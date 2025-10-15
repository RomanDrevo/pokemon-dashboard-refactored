export type FetchJsonOptions = RequestInit & {
    timeoutMs?: number
}

export async function fetchJson<T = unknown>(url: string, init?: FetchJsonOptions): Promise<T> {
    const ctrl = new AbortController()
    const timeoutMs = init?.timeoutMs ?? 12000

    const timeout = setTimeout(() => ctrl.abort(), timeoutMs)

    try {
        const { signal, ...rest } = init ?? {}
        const res = await fetch(url, { signal: ctrl.signal, ...rest })

        if (!res.ok) {

            throw new Error(`HTTP ${res.status}`)
        }

        return (await res.json()) as T
    } catch (e: any) {

        throw e
    } finally {
        clearTimeout(timeout)
    }
}

