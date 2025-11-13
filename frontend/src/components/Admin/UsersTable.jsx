import React from 'react'

const mockUsers = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'User' },
  { id: 3, name: 'Carmen Diaz', email: 'carmen@example.com', role: 'Moderator' },
]

export default function UsersTable() {
  return (
    <div className="bg-white/5 rounded-lg p-4">
      <h3 className="text-lg font-medium text-white mb-3">Recent Users</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-blue-100">
            <tr>
              <th className="py-2">Name</th>
              <th className="py-2">Email</th>
              <th className="py-2">Role</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody className="text-white/90">
            {mockUsers.map((u) => (
              <tr key={u.id} className="border-t border-white/5">
                <td className="py-3">{u.name}</td>
                <td className="py-3 text-sm text-blue-100">{u.email}</td>
                <td className="py-3">{u.role}</td>
                <td className="py-3">
                  <button className="text-sm px-2 py-1 bg-white/10 rounded">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
