import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { PokemonList } from './components/PokemonList';
import { PokemonDetails } from './components/PokemonDetails';
import {qk, queryClient, usePokemonDetails, usePokemonList, usePokemonSpecies} from "./queries/pokemon.ts";

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
`;

const Header = styled.h1`
  color: white;
  text-align: center;
  margin-bottom: 30px;
  font-size: 48px;
`;

const Dashboard = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

function App() {
    // selection is now just the selected pokemon URL (server-state lives in the data layer)
    const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

    // list query (replaces fetch in useEffect & local loading/error state)
    const listQuery = usePokemonList(1000, 10);

    // details/species queries are driven by selectedUrl
    const detailsQuery = usePokemonDetails(selectedUrl ?? undefined);
    const speciesQuery = usePokemonSpecies(detailsQuery.data?.species.url);

    // preserve the old "selectedPokemon" shape for child props
    const selectedPokemon =
        detailsQuery.data
            ? {
                ...detailsQuery.data,
                description:
                    speciesQuery.data?.flavor_text_entries?.find((e) => e.language?.name === 'en')
                        ?.flavor_text?.replace(/[\n\f]/g, ' ') ?? 'No description',
            }
            : null;

    const handleSelectPokemon = (url: string) => {
        setSelectedUrl(url); // triggers details/species queries; previous requests are auto-cancelled
    };

    const handleRefresh = () => {
        // Invalidate list to re-pick a fresh random 10 and refetch (cached by React Query)
        queryClient.invalidateQueries({ queryKey: qk.list }).then();
    };

    return (
        <AppContainer>
            <Header>🎮 Pokémon Dashboard</Header>
            <Dashboard>
                <PokemonList
                    pokemon={listQuery.data ?? []}
                    loading={listQuery.isLoading}
                    error={listQuery.isError ? 'Failed to load Pokemon' : null}
                    onSelect={handleSelectPokemon}
                    onRefresh={handleRefresh}
                    selectedPokemon={selectedPokemon}
                />
                <PokemonDetails
                    pokemon={selectedPokemon}
                    loading={detailsQuery.isLoading || speciesQuery.isLoading}
                    error={(detailsQuery.isError || speciesQuery.isError) ? 'Failed to load Pokemon details' : null}
                    onRetry={() => detailsQuery.refetch()} // keep the same UX contract
                />
            </Dashboard>
        </AppContainer>
    );
}

export default App;
