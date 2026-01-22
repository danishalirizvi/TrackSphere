# TrackSphere Ingestion Server

Express.js server that handles event ingestion, identity stitching, and real-time streaming for the TrackSphere analytics system.

## Running

```bash
npm run dev
```

Server starts on `http://localhost:5001` (or `PORT` from .env)

## Environment Variables

Create a `.env` file:

```env
MONGO_URI=mongodb://localhost:27017/tracksphere
PORT=5001
```

## API Endpoints

### POST /collect
Ingests tracking events from the client SDK.

**Body:**
```json
{
  "identity": {
    "simpleId": "uuid",
    "advancedId": "user-agent",
    "complexId": "hardware-fingerprint",
    "userId": "user-123"
  },
  "event": "button_click",
  "url": "https://example.com/page",
  "metadata": {
    "browser": "Chrome",
    "os": "Mac OS",
    "device": "Desktop"
  }
}
```

Stores in both Event (time-series) and Heartbeat collections.

### POST /identify
Stitches anonymous events to a known user ID.

**Body:**
```json
{
  "userId": "user-123",
  "identity": {
    "complexId": "hardware-fingerprint"
  }
}
```

Updates all matching historical events to include the userId.

### GET /admin/stream
Server-Sent Events endpoint for real-time user activity updates.

Returns a stream of Heartbeat updates as users interact with tracked applications.

### GET /admin/stats
Returns aggregated analytics.

**Query Params:**
- `mode`: `simpleId` | `advancedId` | `complexId` (default: `simpleId`)

**Response:**
```json
{
  "totalUnique": 150,
  "topPages": [
    { "_id": "/home", "count": 450 },
    { "_id": "/products", "count": 320 }
  ],
  "timeline": [
    { "_id": "2024-01-22 10:00", "count": 45 }
  ]
}
```

## MongoDB Collections

### Event (Time-Series)
Permanent log of all tracking events. Configured with:
- `timeField`: timestamp
- `metaField`: identity
- `granularity`: seconds

### Heartbeat (Standard)
Latest state per active user. Features:
- Unique by `identity.simpleId`
- TTL index: auto-deletes after 5 minutes of inactivity
- Watched by Change Streams for real-time updates

## Notes

- Requires MongoDB replica set for Change Streams
- CORS configured for localhost:3000 and localhost:3001
- Uses `nodemon` with `ts-node/esm` loader for hot reloading
