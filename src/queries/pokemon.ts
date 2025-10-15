import { QueryClient, useQuery } from '@tanstack/react-query';
import { fetchJson } from '../services/fetchJson';
import type {
    PokemonListResponse,
    PokemonListItem,
    PokemonDetails,
    PokemonSpecies,
} from '../types/types.ts';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,                 // basic reliability
            staleTime: 60_000,        // avoid refetch on focus
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: false,
        },
    },
});

export const qk = {
    list: ['pokemon', 'list'] as const,
    details: (url: string) => ['pokemon', 'details', url] as const,
    species: (url: string) => ['pokemon', 'species', url] as const,
};

function pickRandom<T>(arr: T[], n: number): T[] {
    const used = new Set<number>();
    const out: T[] = [];
    while (out.length < n && out.length < arr.length) {
        const i = Math.floor(Math.random() * arr.length);
        if (!used.has(i)) {
            used.add(i);
            out.push(arr[i]);
        }
    }
    return out;
}

export type PokemonCardItem = PokemonListItem & { image: string | null };

// Keep existing behavior: limit=1000, then build 10 items with images by fetching details
export function usePokemonList(limit = 1000, cardCount = 10) {
    return useQuery({
        queryKey: qk.list,
        queryFn: async () => {
            const list = await fetchJson<PokemonListResponse>(`https://pokeapi.co/api/v2/pokemon?limit=${limit}`);
            const randomTen = pickRandom(list.results, cardCount);


            const withImages: PokemonCardItem[] = [];
            for (const p of randomTen) {
                const d = await fetchJson<PokemonDetails>(p.url);
                withImages.push({ ...p, image: d.sprites.front_default ?? null });
            }

            return withImages;
        },
    });
}

export function usePokemonDetails(url?: string) {
    return useQuery({
        enabled: !!url,
        queryKey: url ? qk.details(url) : qk.details(''),
        queryFn: () => fetchJson<PokemonDetails>(url!),
    });
}

export function usePokemonSpecies(url?: string) {
    return useQuery({
        enabled: !!url,
        queryKey: url ? qk.species(url) : qk.species(''),
        queryFn: () => fetchJson<PokemonSpecies>(url!),
    });
}
