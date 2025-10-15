# AI_USAGE.md

## Tools Used
- **Augment Code** (AI pair-programming assistant integrated in Web Storm IDE)
- **ChatGPT (GPT-5)** — for documentation and reasoning only

## Workflow & Purpose

### 1. Coding Assistance (Augment Code)
Used **Augment Code** for inline suggestions during refactoring:
- Generated boilerplate for `usePokemonList` and `usePokemonDetails` hooks.
- Suggested initial `fetchJson` utility and timeout/AbortController logic.
- Provided TypeScript type hints for `PokemonListResponse` and `PokemonDetails`.
- Generated initial unit test templates with React Testing Library.

I reviewed each suggestion manually, accepted only the relevant lines,  
and corrected several cases where the assistant mis-used React Query v3 syntax.

### 2. Manual Adjustments
After AI suggestions:
- Updated all hook signatures to use React Query v5 API (`gcTime`, `staleTime`).
- Renamed query keys and refactored error normalization.
- Added JSDoc-style comments for maintainability.
- Verified type correctness and runtime behavior.

### 3. Documentation (ChatGPT)
Used ChatGPT only for non-code work:
- Wrote and formatted `ANALYSIS.md` and `ARCHITECTURE.md`.
- Rephrased sections for clarity and English fluency.

## Human Validation
All code changes were validated manually:
- Ran all queries and verified data flow via React Query DevTools.
- Confirmed no regressions in selection, retry, or caching.
- Adjusted eslint/prettier formatting manually before commit.

## Reflections
**Pros:**
- Augment Code sped up boilerplate generation and repetitive patterns.
- Useful for autocomplete and test scaffolding.

**Cons:**
- Sometimes produced outdated API syntax or unnecessary generic types.
- Needed manual cleanup and adjustment for naming conventions.

**Conclusion:**
Augment Code acted as a fast autocomplete assistant.
I remained in full control of the codebase architecture, review, and testing.
AI assisted in low-risk repetitive code, not in design or decision-making.
