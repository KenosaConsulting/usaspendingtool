# HPDA Intelligence Platform - Web Frontend

React-based web dashboard for the HPDA Intelligence Platform MVP. Provides an intuitive interface for exploring government contract recompete opportunities.

## Features

- **Opportunity Discovery**: Browse and filter upcoming contract recompetes
- **Vulnerability Scoring**: Visual indicators for opportunity attractiveness
- **Detailed Analysis**: Comprehensive contract and incumbent information
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Fast build tool and dev server
- **TanStack Query** - Data fetching and caching
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Axios** - HTTP client

## Getting Started

### Prerequisites

- Node.js 18+
- Backend API running on http://localhost:3001

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

The app will be available at http://localhost:3000

### Build for Production

```bash
# Type check and build
pnpm build

# Preview production build
pnpm preview
```

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Layout.tsx
│   ├── MetricCard.tsx
│   ├── OpportunityCard.tsx
│   └── DataTable.tsx
├── routes/          # Page components
│   ├── Home.tsx
│   ├── Opportunities.tsx
│   ├── OpportunityDetail.tsx
│   └── VendorProfile.tsx
├── lib/
│   ├── api.ts       # API client
│   └── types.ts     # TypeScript types
├── styles/
│   └── index.css    # Global styles
├── App.tsx          # Root component
└── main.tsx         # Entry point
```

## API Integration

The frontend connects to the backend API via Vite's proxy configuration:

```typescript
// vite.config.ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true
    }
  }
}
```

All API calls are made through the `api.ts` client:

```typescript
import { opportunitiesApi } from './lib/api';

// Fetch opportunities
const opportunities = await opportunitiesApi.getAll({
  horizonMonths: 12,
  minValue: 1000000,
  limit: 50
});

// Get single opportunity
const opportunity = await opportunitiesApi.getById('contract-123');
```

## Key Components

### MetricCard

Display key metrics with title, value, and subtitle.

```tsx
<MetricCard
  title="Opportunities"
  value={25}
  subtitle="Expiring in 12 months"
/>
```

### OpportunityCard

Show opportunity summary with vulnerability score.

```tsx
<OpportunityCard opportunity={opportunityData} />
```

### DataTable

Flexible table component with custom column rendering.

```tsx
<DataTable
  data={opportunities}
  columns={[
    { header: 'Title', accessor: 'title' },
    {
      header: 'Value',
      accessor: 'value',
      cell: (value) => `$${(value / 1000000).toFixed(2)}M`
    }
  ]}
/>
```

## Development

### Type Checking

```bash
pnpm type-check
```

### Linting

```bash
pnpm lint
```

## Modular Design

This frontend follows the "bricks and studs" philosophy:

- **Self-contained components** - Each component is independent with clear props
- **Defined contracts** - TypeScript types define all data structures
- **Easy regeneration** - Components can be rebuilt from specs without breaking integrations
- **Minimal coupling** - Components only depend on public APIs

Each component is a "brick" that connects via well-defined "studs" (props, types, API contracts).

## Future Enhancements

- [ ] Vendor profile pages
- [ ] Market intelligence dashboard
- [ ] Report generation
- [ ] Advanced search and filtering
- [ ] Data visualization charts
- [ ] Real-time updates via WebSocket
- [ ] User authentication
- [ ] Saved searches and alerts

## License

Proprietary
