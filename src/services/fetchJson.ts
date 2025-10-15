
export async function fetchJson<T = unknown>(
    url: string,
    init?: RequestInit
): Promise<T> {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 12000);

    try {
        const res = await fetch(url, { signal: ctrl.signal, ...init });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as T;
    } finally {
        clearTimeout(timeout);
    }
}
