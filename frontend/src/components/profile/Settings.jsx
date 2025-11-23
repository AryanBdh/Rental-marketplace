import React from 'react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function Settings({ profileData, setProfileData, handleSaveProfile }) {
  return (
    <div className="space-y-6">
      <div className="bg-[#FFF2C6] rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Settings</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Display Name</label>
            <Input value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <Input value={profileData.email} disabled />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Payout Method (UPI / Bank)</label>
            <Input placeholder="e.g. UPI ID or Bank account" />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button className="btn-accent" onClick={handleSaveProfile}>Save Settings</Button>
        </div>
      </div>
    </div>
  )
}
