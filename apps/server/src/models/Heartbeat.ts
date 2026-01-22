import type { Heartbeat } from "@tracksphere/shared"
import mongoose, { Schema } from "mongoose"

const HeartbeatSchema = new Schema<Heartbeat>({
  identity: {
    simpleId: { type: String, required: true, unique: true },
    complexId: { type: String, required: true },
    userId: { type: String, default: null },
    advancedId: { type: String, required: true },
  },
  lastAction: { type: String },
  url: { type: String },
  updatedAt: { type: Date, default: Date.now, expires: 300 }, // Auto-delete after 5 mins of inactivity
  metadata: {
    browser: String,
    os: String,
    device: String,
    ip: String,
  },
})

export const HeartbeatModel = mongoose.model("Heartbeat", HeartbeatSchema)
