export interface IdentityProfile {
  simpleId: string
  advancedId: string
  complexId: string
  userId?: string | null
}

export interface TrackingEvent {
  timestamp?: Date
  identity: IdentityProfile
  event: string
  url: string
  metadata: {
    browser: string
    os: string
    device: string
    ip?: string
  }
}

export interface Heartbeat {
  _id?: string // MongoDB ObjectID (optional in frontend)
  identity: IdentityProfile
  lastAction: string // e.g., 'click_purchase', 'page_view'
  url: string // The current URL the user is on
  updatedAt: Date // Used for the "active" calculation and TTL
  metadata: {
    browser: string
    os: string
    device: string
  }
}
