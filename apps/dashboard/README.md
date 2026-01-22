# TrackSphere Dashboard

Real-time analytics dashboard for monitoring user behavior and activity tracked by TrackSphere.

## Running

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001)

## Features

- **Real-Time User Monitoring**: See active users and their current activity using Server-Sent Events
- **Analytics Overview**: View unique users, top pages, and activity timelines
- **Identity Mode Selection**: Switch between Simple, Advanced, and Complex ID tracking modes
- **Live Updates**: Automatic updates as users interact with tracked applications

## How It Works

The dashboard connects to the ingestion server via:
- **SSE Connection** (`/admin/stream`): Receives real-time heartbeat updates
- **Stats API** (`/admin/stats`): Fetches aggregated analytics data

The `useOmniStream` hook manages the SSE connection and automatically removes inactive users (no activity for 2+ minutes).

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TailwindCSS 4
- Recharts (for data visualization)
- Lucide React (icons)
- TypeScript

## Development

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Configuration

The dashboard connects to the ingestion server at `http://localhost:5001`. Update the URL in `src/hooks/useOmniStream.ts` if your server runs on a different address.
