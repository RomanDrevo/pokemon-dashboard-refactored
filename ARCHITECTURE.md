## 1. Changes Summary

### What was fixed and why
- Replaced  `fetch` logic inside components with a centralized **React Query data layer**.
- Added `fetchJson` utility with timeout, AbortController, and error normalization.
- Improved UX via built-in retry, cache, and cancellation (fixes UI jitter and race conditions).
- Simplified `App.tsx` — it now only handles UI and selection, not data logic.

### What was not fixed
- Did not fix selection highlight bug (Issue #2) or typing (Issue #7) — deferred for next phase.
- Kept original over-fetch (limit=1000) and sequential detail loading to preserve behavior.

### Assumptions & Trade-offs
- Project is maintained by a small team → prioritize readability over complex abstractions.
- Limited time scope (1–2 days) → focus on one architectural fix (cache/retry/cancel).
- Added one lightweight dependency (TanStack Query) instead of custom cache layer.
- Preserved sequential thumbnail fetch for behavioral parity.


## 2. Scaling Considerations

### 10 widgets
- React Query easily handles up to 10 widgets.
- Use consistent `queryKey` naming to isolate cache entries.
- Increase `gcTime` to preserve cached data longer.
- Use Suspense boundaries to avoid cascade loading.

### 100 widgets
- At ~100 widgets, query concurrency and memory usage become bottlenecks.
- Introduce a widget orchestrator to throttle or batch queries.
- Lazy-load inactive widgets (`enabled` flag) or virtualize hidden sections.
- If widgets share data, consider promoting it to a global store (Zustand or Redux).

### Real-time data
- Introduce WebSocket or SSE connection that updates the cache via `queryClient.setQueryData`.
- Use optimistic updates and revalidation on reconnect.
- Throttle incoming events to prevent re-render storms.
- Retain React Query as the single source of truth for both push & pull data.



## 3. Production Readiness

### Monitoring
Track:
- Cache hit rate (React Query Devtools)
- API error rate & retry success
- Request latency (avg/p95)
- LCP / INP / CLS via Web Vitals
  Tools:
- Sentry for error tracking
- React Query Devtools for cache insight
- Chrome Performance panel for profiling

### Error Handling
- Centralized error normalization in `fetchJson`.
- Consistent error states exposed via React Query.
- Use Sentry or custom logger for `onError` hooks.
- Graceful UI fallback (“Retry” buttons, friendly messages).

### Performance
- Use `staleTime` and `gcTime` to minimize redundant refetches.
- Memoize heavy components, use React.Suspense for async data.
- Audit with Lighthouse & React Profiler.
- Monitor LCP, INP, and TTI in production.

### Rollback Strategy
- Deploy feature branches → smoke test → merge to main.
- Use versioned deploys (Vercel/Netlify preview → promote or revert).
- Keep previous build artifact for instant rollback.
- All React Query changes are backward compatible, making rollback low-risk.
