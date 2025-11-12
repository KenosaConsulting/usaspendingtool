# Frontend Implementation Summary

## Overview

The HPDA Intelligence Platform frontend is a React-based web application that provides an intuitive interface for exploring government contract recompete opportunities.

## Architecture

### Technology Stack

- **React 18** with TypeScript for type safety
- **Vite** for fast development and optimized builds
- **TanStack Query** (React Query) for efficient data fetching and caching
- **React Router v6** for client-side routing
- **Tailwind CSS** for utility-first styling
- **Axios** for HTTP requests

### Project Structure

```
packages/web/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Layout.tsx       # Main layout with navigation
│   │   ├── MetricCard.tsx   # Metric display card
│   │   ├── OpportunityCard.tsx  # Opportunity summary card
│   │   └── DataTable.tsx    # Generic data table
│   ├── routes/              # Page components
│   │   ├── Home.tsx         # Dashboard home page
│   │   ├── Opportunities.tsx  # Opportunities list with filters
│   │   ├── OpportunityDetail.tsx  # Single opportunity view
│   │   └── VendorProfile.tsx  # Vendor profile (placeholder)
│   ├── lib/
│   │   ├── api.ts           # API client with typed endpoints
│   │   └── types.ts         # TypeScript interfaces
│   ├── styles/
│   │   └── index.css        # Global styles and Tailwind
│   ├── App.tsx              # Root component with routing
│   └── main.tsx             # Application entry point
├── index.html               # HTML template
├── package.json             # Dependencies and scripts
├── vite.config.ts           # Vite configuration with proxy
├── tailwind.config.js       # Tailwind CSS configuration
└── tsconfig.json            # TypeScript configuration
```

## Key Features

### 1. Home Dashboard

**File:** `src/routes/Home.tsx`

- Displays key metrics (total opportunities, pipeline value, urgent count)
- Shows recent opportunities with cards
- Provides quick action buttons for navigation
- Uses React Query for data fetching with caching

### 2. Opportunities List

**File:** `src/routes/Opportunities.tsx`

- Filterable table of opportunities
- Filters: horizon months, minimum value, agency
- Interactive data table with custom column rendering
- Vulnerability score color coding (green/orange/red)
- Direct links to opportunity details

### 3. Opportunity Detail Page

**File:** `src/routes/OpportunityDetail.tsx`

- Comprehensive contract information
- Key metrics display
- Incumbent vendor details
- NAICS codes
- Placeholder for competitive analysis (future)

### 4. Vendor Profile (Placeholder)

**File:** `src/routes/VendorProfile.tsx`

- Placeholder page for future vendor analysis
- Documents planned features

## Component Design

All components follow the **"bricks and studs"** philosophy:

### MetricCard

```typescript
interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
}
```

**Purpose:** Display a single metric with title, value, and optional subtitle
**Contract:** Simple props interface with no dependencies

### OpportunityCard

```typescript
interface OpportunityCardProps {
  opportunity: Opportunity;
}
```

**Purpose:** Display opportunity summary with vulnerability score
**Contract:** Takes Opportunity type, renders as clickable card

### DataTable

```typescript
interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
}
```

**Purpose:** Generic table with custom column rendering
**Contract:** Flexible column definitions with accessor paths and custom cell renderers

### Layout

```typescript
interface LayoutProps {
  children: React.ReactNode;
}
```

**Purpose:** Application shell with navigation
**Contract:** Wraps pages with consistent header and container

## API Integration

### Configuration

Vite proxy configuration forwards API requests to backend:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true
    }
  }
}
```

### API Client

**File:** `src/lib/api.ts`

Centralized API client with typed endpoints:

```typescript
opportunitiesApi.getAll(params?)
opportunitiesApi.getById(id)
vendorsApi.getProfile(id)
vendorsApi.search(query, limit?)
```

### Data Types

**File:** `src/lib/types.ts`

TypeScript interfaces for all API responses:
- `Opportunity`
- `Vendor`
- `VendorContract`
- `ApiResponse<T>`

## State Management

- **React Query** for server state (data fetching, caching, synchronization)
- **useState** for local component state (filters, form inputs)
- **React Router** for URL state (current page, route params)

No global state management needed for MVP - keep it simple.

## Styling

**Tailwind CSS** utility classes for:
- Responsive layouts (grid, flex)
- Component styling (colors, spacing, borders)
- Hover and focus states
- Typography

Global styles in `src/styles/index.css` include Tailwind directives and base font settings.

## Development Workflow

### Running the App

```bash
# Install dependencies
pnpm install

# Start dev server (http://localhost:3000)
pnpm dev

# Type check
pnpm type-check

# Build for production
pnpm build

# Preview production build
pnpm preview
```

### Development Server

- Hot module replacement (HMR) for instant updates
- TypeScript type checking in editor
- Automatic proxy to backend API
- Source maps for debugging

## Build Output

Production build creates optimized assets:
- HTML with inlined critical CSS
- Hashed JavaScript bundle with code splitting
- Compressed CSS bundle
- All assets minified and gzipped

**Build metrics:**
- `index.html`: ~0.47 kB
- CSS bundle: ~11.6 kB (3 kB gzipped)
- JS bundle: ~251 kB (82 kB gzipped)

## Type Safety

Full TypeScript coverage:
- All components typed with explicit return types
- API responses typed with interfaces
- Props interfaces for all components
- Strict mode enabled

## Error Handling

- React Query handles loading and error states
- Graceful fallbacks for empty data
- Clear error messages to users
- Type guards for optional data

## Accessibility

- Semantic HTML elements
- Proper heading hierarchy
- Focus states on interactive elements
- ARIA labels where needed (can be enhanced)

## Future Enhancements

Documented in README.md:
- [ ] Vendor profile pages
- [ ] Market intelligence dashboard
- [ ] Report generation
- [ ] Advanced search and filtering
- [ ] Data visualization charts
- [ ] Real-time updates via WebSocket
- [ ] User authentication
- [ ] Saved searches and alerts

## Testing Strategy (Future)

Recommended additions:
- Vitest for unit tests
- React Testing Library for component tests
- Playwright for E2E tests
- Mock Service Worker (MSW) for API mocking

## Performance Optimizations

Current:
- React Query caching (5 minute stale time)
- Code splitting by route
- Lazy loading images
- Optimized Tailwind CSS (production only includes used classes)

Future:
- Virtual scrolling for large lists
- Image optimization and lazy loading
- Service worker for offline support
- Bundle analysis and optimization

## Browser Support

Modern browsers supporting ES2020:
- Chrome/Edge 80+
- Firefox 72+
- Safari 13.1+

## Deployment

Production-ready build outputs to `dist/`:
- Serve with any static file server
- Configure server to redirect all routes to index.html (SPA routing)
- Set appropriate cache headers for assets

Example Nginx config:
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

## Contract Specification

### Public API (Component Exports)

All components in `src/components/` are self-contained and can be used independently:

```typescript
// MetricCard.tsx
export default function MetricCard(props: MetricCardProps): React.ReactElement

// OpportunityCard.tsx
export default function OpportunityCard(props: OpportunityCardProps): React.ReactElement

// DataTable.tsx
export default function DataTable<T>(props: DataTableProps<T>): React.ReactElement

// Layout.tsx
export default function Layout(props: LayoutProps): React.ReactElement
```

### API Client Contract

```typescript
// lib/api.ts
export const opportunitiesApi: {
  getAll(params?: OpportunityFilters): Promise<Opportunity[]>
  getById(id: string): Promise<Opportunity>
}

export const vendorsApi: {
  getProfile(id: string): Promise<Vendor>
  search(query: string, limit?: number): Promise<Vendor[]>
}
```

## Regeneration Notes

This frontend can be regenerated from:
1. This specification document
2. The README.md contract
3. TypeScript type definitions in `lib/types.ts`
4. The component interface definitions

All components follow single responsibility principle and can be rebuilt independently without breaking the system.
