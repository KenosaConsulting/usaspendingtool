# Forecast Matcher Feature

Surgical integration of CaptureGPT v1.4 forecast matching functionality.

## Status
Phase 1: Foundation - Complete
Phase 2: Components - Pending
Phase 3: Results Display - Pending
Phase 4: Integration - Pending
Phase 5: Testing - Pending

## Architecture
- **types.ts** - Data contracts (Contractor, MatchResult, Theme, ThematicPipeline)
- **api.ts** - CaptureGPT backend API client
- **components/** - UI components (to be added)
- **ForecastPage.tsx** - Main orchestrator (to be added)

## External Dependencies
- CaptureGPT backend running on port 3001
- Google Gemini API (via backend)

## Configuration
Add to `.env`:
```
VITE_CAPTUREGPT_API_URL=http://localhost:3001
```

## Integration Approach
Surgical integration - copy working components, adapt styling, call external API.

See: `/PIVOT_DECISION_2025-11-11.md` for project context.
