// src/queries/pokemon.ts
import { useQuery, QueryClient } from '@tanstack/react-query';
import type {PokemonListResponse, PokemonDetails, PokemonListItem, PokemonSpecies} from '../types/types.ts';
import {fetchJson} from "../services/fetchJson.ts";

const getIdFromPokemonUrl = (url: string)=> {
    // e.g. .../pokemon/818/ -> "818"
    const parts = url.split('/').filter(Boolean);
    return parts[parts.length - 1];
}
const  spriteFromPokemonUrl = (url: string) => {
    const id = getIdFromPokemonUrl(url);
    // choose one sprite source; official-artwork looks nicer but heavier
    // return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

export type PokemonListItemWithImage = PokemonListItem & { image: string };

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            staleTime: 60_000,
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: false,
        },
    },
});

const qk = {
    list: ['pokemon', 'list'] as const,
    details: (url: string) => ['pokemon', 'details', url] as const,
    species: (url: string) => ['pokemon', 'species', url] as const,
};

// Keep existing functionality: still load 1000 (optimizing to 10 is a separate issue)
export function usePokemonList(limit = 1000) {
    return useQuery({
        queryKey: qk.list,
        queryFn: () =>
            fetchJson<PokemonListResponse>(`https://pokeapi.co/api/v2/pokemon?limit=${limit}`),
        // OPTIONAL: enrich items with computed sprite URL to avoid N+1 for thumbnails
        // If you prefer not to change data shape here, move this mapping into a `utils` and use in the List component.
        select: (data): { results: PokemonListItemWithImage[] } => ({
            results: data.results.map((p) => ({
                ...p,
                image: spriteFromPokemonUrl(p.url),
            })),
        }),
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