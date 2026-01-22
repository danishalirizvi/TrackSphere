"use client"
import { useState } from "react"
import { omni } from "../../../../packages/sdk/src/index"

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const handlePurchase = () => {
    omni.track("click_purchase", { item: "Premium Plan", price: 49.99 })
    alert("Check your dashboard! A purchase event was sent.")
  }

  const handleLogin = () => {
    const dummyUserId = "user_88"
    omni.identify(dummyUserId) // This triggers our stitching logic!
    setIsLoggedIn(true)
  }

  return (
    <div className="p-20 text-center">
      <h1 className="text-4xl font-bold mb-8">Welcome to the Main App</h1>

      <div className="space-x-4">
        <button
          onClick={() => omni.track("button_click", { color: "blue" })}
          className="bg-blue-500 text-white px-6 py-2 rounded"
        >
          Click Me
        </button>

        <button
          onClick={handlePurchase}
          className="bg-green-500 text-white px-6 py-2 rounded"
        >
          Buy Now
        </button>

        {!isLoggedIn ? (
          <button
            onClick={handleLogin}
            className="bg-black text-white px-6 py-2 rounded"
          >
            Login as User_88
          </button>
        ) : (
          <span className="text-gray-500">Logged in as User_88</span>
        )}
      </div>
    </div>
  )
}
