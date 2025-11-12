# Archived Features

This directory contains features that have been archived during the strategic pivot to focus exclusively on Recompete Radar.

## Strategic Pivot - November 11, 2025

**Decision:** Focus 100% on Recompete Radar analysis
**Rationale:** Ruthless simplicity - one powerful, focused tool is better than multiple half-baked features

## Archived Features

### Market Explorer (`features/market/`)
**Archived Date:** November 11, 2025
**Status:** Partially complete (Sprint 2.5)

**What it did:**
- Market opportunity analysis with growth segments
- Agency spending trends and Q4 surge detection
- Procurement velocity metrics
- Contract vehicle breakdowns
- Filter preset save/load functionality

**Why archived:**
- Strategic pivot to focus on recompete analysis
- Market Explorer is a horizontal feature that dilutes focus
- Can be restored later if business direction changes

**Components included:**
- `MarketExplorer.tsx` - Main feature component
- PresetManager integration
- Market tuning sliders
- Agency spending visualizations

**Related Sprint Docs:**
- `/packages/analysis/src/analyzers/SPRINT2_COMPLETION_SUMMARY.md`
- `/packages/analysis/src/analyzers/SPRINT2.5_STATUS.md`

### Coming Soon Placeholders (`components/ComingSoon.tsx`)
**Archived Date:** November 11, 2025

Placeholder components for:
- Competitive Landscape
- Vendor Intelligence
- Capture Lab

These were never implemented - only UI placeholders existed.

## Restoration Guide

If you need to restore any archived feature:

1. **Check dependencies** - Ensure all imports still resolve
2. **Review API endpoints** - Backend routes may have changed
3. **Update documentation** - Sprint notes may be outdated
4. **Test thoroughly** - Code has not been maintained since archival

## Archive Structure

```
_archived/
├── README.md (this file)
├── features/
│   └── market/           # Market Explorer feature
└── components/           # Shared components no longer used
```
