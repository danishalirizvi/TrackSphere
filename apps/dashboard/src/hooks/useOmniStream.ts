import type { Heartbeat } from "@tracksphere/shared"
import { useEffect, useState } from "react"

// type ActiveUserIdentity = Omit<IdentityProfile, "advancedId"> & {
//   advancedId?: IdentityProfile["advancedId"]
// }

// export type ActiveUser = {
//   identity: ActiveUserIdentity
//   lastAction?: string
//   url?: string
//   updatedAt?: string
// }

export function useOmniStream() {
  const [activeUsers, setActiveUsers] = useState<Heartbeat[]>([])

  useEffect(() => {
    const eventSource = new EventSource("http://localhost:5001/admin/stream")

    eventSource.onmessage = (event) => {
      const data: Heartbeat = JSON.parse(event.data)
      setActiveUsers((prev) => {
        // Find if user already exists in the list
        const index = prev.findIndex(
          (u) => u.identity.simpleId === data.identity.simpleId,
        )
        const newList = [...prev]

        if (index > -1) {
          newList[index] = data // Update existing
        } else {
          newList.unshift(data) // Add new
        }
        return newList
      })
    }

    return () => eventSource.close()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime()
      setActiveUsers((prev) =>
        prev.filter((user) => {
          const lastUpdate = new Date(user.updatedAt).getTime()
          // Remove if inactive for more than 2 minutes (120,000 ms)
          return now - lastUpdate < 120000
        }),
      )
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  return activeUsers
}
