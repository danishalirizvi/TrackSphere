import { getComplexId, getSimpleId } from "./fingerprint"

class TrackSphere {
  private base = "http://localhost:5001"

  /**
   * Tracks a standard event and sends it to the ingestion server.
   * Uses navigator.sendBeacon for reliable delivery even if the page is closing.
   */
  async track(event: string, metadata: Record<string, any> = {}) {
    const payload = {
      identity: {
        simpleId: getSimpleId(),
        advancedId: navigator.userAgent,
        complexId: getComplexId(),
        userId: localStorage.getItem("omni_uid") || null,
      },
      event,
      url: window.location.href,
      timestamp: new Date(),
      metadata: {
        browser: navigator.appName,
        os: navigator.platform,
        device: "Desktop",
        ...metadata,
      },
    }

    const blob = new Blob([JSON.stringify(payload)], {
      type: "application/json",
    })
    navigator.sendBeacon(`${this.base}/collect`, blob)
  }

  /**
   * Identifies an anonymous user and triggers the backend identity stitching logic.
   * Links historical anonymous data (based on complexId) to the new userId.
   */
  async identify(userId: string) {
    localStorage.setItem("omni_uid", userId)

    try {
      await fetch(`${this.base}/identify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          identity: {
            complexId: getComplexId(),
          },
        }),
      })

      // Track an initial event under the new identity
      this.track("user_identified")
    } catch (error) {
      console.error("[TrackSphere] Identity stitching failed:", error)
    }
  }
}

export const tracker = new TrackSphere()
export const omni = tracker // Backward compatibility alias
