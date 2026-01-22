import type { TrackingEvent } from "@tracksphere/shared"
import mongoose, { Schema } from "mongoose"

const EventSchema = new Schema<TrackingEvent>(
  {
    timestamp: { type: Date, required: true },
    identity: {
      simpleId: { type: String, required: true },
      advancedId: { type: String, required: true },
      complexId: { type: String, required: true },
      userId: { type: String, default: null },
    },
    event: { type: String, required: true },
    url: { type: String, required: true },
    metadata: {
      browser: String,
      os: String,
      device: String,
      ip: String,
    },
  },
  {
    // CRITICAL: MongoDB Time-Series Configuration
    timeseries: {
      timeField: "timestamp",
      metaField: "identity",
      granularity: "seconds",
    },
  },
)

// Adding an index to the metaField for faster ID lookups
EventSchema.index({ "identity.simpleId": 1, "identity.complexId": 1 })

export const EventModel = mongoose.model<TrackingEvent>("Event", EventSchema)
