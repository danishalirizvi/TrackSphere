# TrackSphere

A powerful user analytics and behavior tracking system with multi-tier identity resolution and real-time monitoring capabilities.

## Features

- **Multi-Tier Identity Resolution**: Track users across sessions using simple localStorage IDs, advanced fingerprinting, and authenticated user IDs
- **Real-Time Analytics Dashboard**: Monitor active users and their behavior in real-time using Server-Sent Events
- **Identity Stitching**: Connect anonymous user behavior to authenticated users retroactively
- **Time-Series Data Storage**: Optimized MongoDB time-series collections for efficient analytics queries
- **Reliable Event Tracking**: Uses `navigator.sendBeacon()` for guaranteed event delivery even during page unload

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB 4.0+ (with replica set configuration for Change Streams)
- npm or compatible package manager

### Installation

```bash
# Install dependencies for all workspaces
npm install
```

### Environment Setup

Create a `.env` file in `apps/server/`:

```env
MONGO_URI=mongodb://localhost:27017/tracksphere
PORT=5001
```

### Running the Application

Start all services in separate terminals:

```bash
# Terminal 1: Ingestion Server (port 5001)
cd apps/server
npm run dev

# Terminal 2: Demo Application (port 3000)
cd apps/main-app
npm run dev

# Terminal 3: Analytics Dashboard (port 3001)
cd apps/dashboard
npm run dev
```

Visit:
- Demo App: http://localhost:3000
- Analytics Dashboard: http://localhost:3001

## Project Structure

```
tracksphere/
├── apps/
│   ├── server/          # Express.js ingestion API
│   ├── main-app/        # Next.js demo application
│   └── dashboard/       # Next.js analytics dashboard
├── packages/
│   ├── sdk/             # Client-side tracking SDK
│   └── shared/          # Shared TypeScript types
└── tsconfig.base.json   # Base TypeScript configuration
```

## Usage

### Tracking Events

```typescript
import { tracker } from '@tracksphere/sdk'

// Track a custom event
tracker.track('button_click', {
  buttonId: 'purchase-btn',
  page: 'checkout'
})

// Track page views
tracker.track('page_view')

// Identify a user (connects anonymous events to known user)
tracker.identify('user-123')
```

### Identity Resolution Tiers

1. **Simple ID**: Persistent UUID in localStorage
2. **Advanced ID**: User agent string (can be combined with server-side IP)
3. **Complex ID**: Hardware fingerprint based on canvas, fonts, screen properties
4. **User ID**: Authenticated user identifier (optional, enables identity stitching)

### API Endpoints

#### POST /collect
Ingests tracking events. Stores in both permanent Event collection and live Heartbeat collection.

#### POST /identify
Stitches historical anonymous events to a known user ID.

#### GET /admin/stream
Server-Sent Events endpoint for real-time user activity monitoring.

#### GET /admin/stats
Returns aggregated analytics (unique users, top pages, activity timeline).

## Tech Stack

- **Frontend**: Next.js 16, React 19, TailwindCSS 4
- **Backend**: Express.js, Node.js with ES modules
- **Database**: MongoDB with Time-Series collections and Change Streams
- **Real-Time**: Server-Sent Events (SSE) for live updates
- **Language**: TypeScript (strict mode, NodeNext modules)

## Development

### Building the SDK

```bash
cd packages/sdk
npm run build
```

### Linting

```bash
cd apps/main-app  # or apps/dashboard
npm run lint
```

### TypeScript

The project uses strict TypeScript configuration:
- NodeNext module resolution (requires `.js` extensions in imports)
- Strict type checking with `noUncheckedIndexedAccess`
- Explicit type imports with `verbatimModuleSyntax`

## MongoDB Setup

For real-time features, MongoDB must be configured as a replica set:

```bash
# Start MongoDB as a replica set
mongod --replSet rs0

# Initialize replica set (in mongo shell)
rs.initiate()
```

The Heartbeat collection uses TTL indexes to auto-delete inactive users after 5 minutes.

## How It Works

1. **Client SDK** tracks events using `navigator.sendBeacon()` with identity profile
2. **Ingestion Server** stores events in two collections:
   - **Event**: Permanent time-series log for analytics
   - **Heartbeat**: Latest state per user with 5-minute TTL
3. **MongoDB Change Streams** watch the Heartbeat collection for updates
4. **Dashboard** receives real-time updates via SSE and displays active users

Identity stitching allows retroactive connection of anonymous sessions to authenticated users when they log in.

## License

MIT
