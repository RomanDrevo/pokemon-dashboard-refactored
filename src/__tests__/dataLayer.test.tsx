import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { usePokemonList, qk } from '../queries/pokemon'
import { fetchJson } from '../services/fetchJson'

// Helper: create a test QueryClient with stable, predictable behavior
function createClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                retry: 0,                      // no retries → easier to count fetch calls
                staleTime: 60_000,             // cache stays fresh for 60s
                gcTime: 60_000,                // garbage collect after 60s
                refetchOnMount: false,
                refetchOnWindowFocus: false,
                refetchOnReconnect: false,
            },
        },
    })
}

// Helper: wrap tested hooks in a React Query provider
function withClient(client: QueryClient) {
    return ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    )
}

describe('Data layer (React Query + fetchJson)', () => {
    const originalFetch = global.fetch as any

    beforeEach(() => {
        vi.useRealTimers()
    })

    afterEach(() => {
        vi.clearAllMocks()
        global.fetch = originalFetch
    })

    test('caches list data and avoids duplicate network calls', async () => {
        const client = createClient()
        const wrapper = withClient(client)

        // 1️⃣ Mock fetch once — simulates successful network call
        global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                results: [{ name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25' }],
            }),
        }) as any

        // 2️⃣ Prefetch data manually → cache is now populated
        await client.prefetchQuery({
            queryKey: qk.list,
            queryFn: () => fetchJson('https://pokeapi.co/api/v2/pokemon?limit=10'),
        })
        expect(global.fetch).toHaveBeenCalledTimes(1)

        // 3️⃣ First hook render → should instantly get data from cache (no new fetch)
        const { result: r1 } = renderHook(() => usePokemonList(10), { wrapper })
        await waitFor(() => expect(r1.current.data?.results?.[0]?.name).toBe('pikachu'))
        expect(global.fetch).toHaveBeenCalledTimes(1)

        // 4️⃣ Second hook render (same queryKey) → also uses cache, no new fetch
        const { result: r2 } = renderHook(() => usePokemonList(10), { wrapper })
        await waitFor(() => expect(r2.current.data?.results?.[0]?.name).toBe('pikachu'))
        expect(global.fetch).toHaveBeenCalledTimes(1)
    })
})
