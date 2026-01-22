"use client"
import { useEffect } from "react"
import { omni } from "../../../../packages/sdk/src/index"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    // Track the initial page view
    omni.track("page_view")
  }, [])

  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
