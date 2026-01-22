"use client"
import { useOmniStream } from "@/hooks/useOmniStream"
import { useState } from "react"
// ... import charts and components

export default function AdminDashboard() {
  const activeUsers = useOmniStream()
  const [idMode, setIdMode] = useState("simpleId")

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">OmniTrack Admin</h1>
        <select
          value={idMode}
          onChange={(e) => setIdMode(e.target.value)}
          className="p-2 border rounded shadow-sm"
        >
          <option value="simpleId">Simple (Cookies)</option>
          <option value="advancedId">Advanced (IP+UA)</option>
          <option value="complexId">Complex (Canvas)</option>
        </select>
      </header>

      {/* 1. Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <p className="text-gray-500 text-sm">Live Users</p>
          <p className="text-3xl font-bold text-green-600">
            {activeUsers.length}
          </p>
        </div>
        {/* ... More cards */}
      </div>

      {/* 2. Live Activity Table */}
      <div className="bg-white rounded-xl shadow-sm border mb-8 overflow-hidden">
        <div className="p-4 border-b bg-gray-50 font-semibold">
          Live Activity Feed
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="text-sm text-gray-400 border-b">
              <th className="p-4">User ID ({idMode})</th>
              <th className="p-4">Current Page</th>
              <th className="p-4">Last Action</th>
            </tr>
          </thead>
          <tbody>
            {activeUsers.map((user) => (
              <tr
                key={user.identity.simpleId}
                className="border-b hover:bg-gray-50 transition-colors"
              >
                <td className="p-4 font-mono text-xs">
                  {user.identity[idMode as keyof typeof user.identity]}
                </td>
                <td className="p-4 text-sm">{user.url}</td>
                <td className="p-4">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                    {user.lastAction}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 3. Historical Charts (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Activity Timeline Chart component goes here */}
      </div>
    </div>
  )
}
