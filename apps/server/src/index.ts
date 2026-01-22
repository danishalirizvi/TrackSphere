import cors from "cors"
import dotenv from "dotenv"
import express from "express"
import mongoose from "mongoose"
import { EventModel } from "./models/Event.js"
import { HeartbeatModel } from "./models/Heartbeat.js"

dotenv.config()
const app = express()

app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"], // Allow both Dashboard and Main App
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
)
app.use(express.json())

mongoose
  .connect(process.env.MONGO_URI!)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ Connection Error:", err))

app.get("/ping", (req, res) => {
  res.send("Omnitrack Ingestion Server is running.")
})
// The Ingestion Route
app.post("/collect", async (req, res) => {
  try {
    const payload = { ...req.body, timestamp: new Date() }

    // 1. Permanent Log (Time-Series) - No .watch() here
    await EventModel.create(payload)

    // 2. Live Update (Standard Collection) - We will .watch() this!
    await HeartbeatModel.findOneAndUpdate(
      { "identity.simpleId": payload.identity.simpleId },
      {
        ...payload,
        updatedAt: new Date(),
        lastAction: payload.event,
      },
      { upsert: true, new: true },
    )

    res.status(204).end()
  } catch (error) {
    res.status(500).end()
  }
})

app.post("/identify", async (req, res) => {
  try {
    const { identity, userId } = req.body

    if (!userId || !identity.complexId) {
      return res.status(400).json({ error: "Missing userId or complexId" })
    }

    // "Stitching": Find all events with this fingerprint that have no userId
    const result = await EventModel.updateMany(
      {
        "identity.complexId": identity.complexId,
        "identity.userId": null,
      },
      {
        $set: { "identity.userId": userId },
      },
    )

    console.log(`🔗 Stitched ${result.modifiedCount} events to User: ${userId}`)

    res.status(200).json({
      success: true,
      matched: result.matchedCount,
      modified: result.modifiedCount,
    })
  } catch (error) {
    console.error("Identity Error:", error)
    res.status(500).json({ error: "Failed to merge identity" })
  }
})

// A simple array to keep track of connected dashboard clients
let clients: any[] = []

app.get("/admin/stream", (req, res) => {
  // 1. Set SSE Headers
  res.setHeader("Content-Type", "text/event-stream")
  res.setHeader("Cache-Control", "no-cache")
  res.setHeader("Connection", "keep-alive")
  res.flushHeaders()

  // 2. Add client to list
  const clientId = Date.now()
  const newClient = { id: clientId, res }
  clients.push(newClient)

  console.log(`📡 Dashboard connected: ${clientId}`)

  // 3. Remove client on disconnect
  req.on("close", () => {
    clients = clients.filter((c) => c.id !== clientId)
    console.log(`❌ Dashboard disconnected: ${clientId}`)
  })
})

// 4. Watch MongoDB for Changes
const eventStream = HeartbeatModel.watch([], { fullDocument: "updateLookup" })

eventStream.on("change", (change) => {
  // Now this will trigger on every 'insert' or 'update' to a user's heartbeat
  const data =
    change.operationType === "insert" || change.operationType === "update"
      ? change.fullDocument
      : null

  if (data) {
    clients.forEach((c) => c.res.write(`data: ${JSON.stringify(data)}\n\n`))
  }
})

app.get("/admin/stats", async (req, res) => {
  try {
    const { mode = "simpleId" } = req.query // simpleId, advancedId, or complexId
    const identityKey = `identity.${mode}`

    // 1. Total Unique Users based on selected mode
    const uniqueUsers = await EventModel.distinct(identityKey)

    // 2. Top Pages (Aggregation)
    const topPages = await EventModel.aggregate([
      { $group: { _id: "$url", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ])

    // 3. Activity Timeline (Events per hour for the last 24h)
    const timeline = await EventModel.aggregate([
      {
        $match: {
          timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d %H:00", date: "$timestamp" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ])

    res.json({
      totalUnique: uniqueUsers.length,
      topPages,
      timeline,
    })
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch stats" })
  }
})

const PORT = process.env.PORT || 5001
app.listen(PORT, () =>
  console.log(`🚀 Ingestion Server at http://localhost:${PORT}`),
)
