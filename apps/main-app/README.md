# TrackSphere Main App

Demo Next.js application that showcases the TrackSphere SDK in action. This app demonstrates how to integrate tracking into a real application.

## Running

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## What This App Does

This is a demonstration application that shows:
- How to integrate the `@tracksphere/sdk` package
- Real-time event tracking (page views, clicks, custom events)
- Identity resolution across sessions
- User identification and event stitching

## Using the SDK

The TrackSphere SDK is integrated to track user behavior:

```typescript
import { tracker } from '@tracksphere/sdk'

// Track events
tracker.track('page_view')
tracker.track('button_click', { buttonId: 'cta' })

// Identify users
tracker.identify('user-123')
```

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TailwindCSS 4
- TypeScript

## Development

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```
