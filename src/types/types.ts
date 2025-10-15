
export interface PokemonListItem {
    name: string;
    url: string; // pokemon endpoint
}
export interface PokemonListResponse {
    results: PokemonListItem[];
}



export interface PokemonDetails {
    id: number;
    name: string;
    sprites?: { front_default?: string | null };
    species: { url: string };
    // ...
}

export interface PokemonSpecies {
    flavor_text_entries?: { flavor_text: string; language?: { name: string } }[];
}