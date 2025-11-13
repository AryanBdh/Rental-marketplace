"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { User, MapPin, Package, Edit, Save, X, Eye, Home, CreditCard, Truck, AlertTriangle } from "lucide-react" // Added CalendarDays
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import toast from "react-hot-toast"

const UserProfile = () => {
  const [activeTab, setActiveTab] = useState("overview")
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
 
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    addresses: [],
  })

  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [ownerItems, setOwnerItems] = useState([])
  const [itemsLoading, setItemsLoading] = useState(false)

  const user = JSON.parse(localStorage.getItem("user")) || {}
  // Normalize roles for feature toggles (supports user.roles array or single user.role string)
  const roles = Array.isArray(user?.roles)
    ? user.roles.map((r) => String(r).toLowerCase())
    : user?.role
    ? [String(user.role).toLowerCase()]
    : []

  const isOwner = roles.includes("owner")
  const isRenter = roles.includes("renter")

  // Load user data on mount
  useEffect(() => {
    async function fetchUserProfile() {
      try {
        const token = localStorage.getItem("token")

        if (!token) {
          setLoading(false)
          return
        }

        const res = await fetch("http://localhost:5000/api/user/profile", {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (!res.ok) throw new Error("Failed to fetch profile")

        const userData = await res.json()

        // Update both local state and localStorage
        setProfileData({
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || "",
          addresses: userData.address || [],
        })

        localStorage.setItem("user", JSON.stringify(userData))
        setLoading(false)
      } catch (error) {
        console.error("Profile fetch error:", error)
        toast.error("Failed to load profile")
        setLoading(false)
      }
    }

    fetchUserProfile()
  }, [])

 

  // Add this useEffect after the existing useEffects, around line 80
  useEffect(() => {
    // load owner items when profile loads if user is owner
    async function fetchOwnerItems() {
      try {
        const stored = JSON.parse(localStorage.getItem('user')) || {}
        const token = localStorage.getItem('token')
        const uid = stored._id || stored.id || null
        if (!uid) return
        setItemsLoading(true)

        // try a few common endpoints
        let res = await fetch(`http://localhost:5000/api/items/user/${uid}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })

        if (!res.ok) {
          res = await fetch(`http://localhost:5000/api/items?owner=${uid}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          })
        }

        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data)) setOwnerItems(data)
          else setOwnerItems([])
        } else {
          setOwnerItems([])
        }
      } catch (err) {
        console.error('Owner items fetch error', err)
        setOwnerItems([])
      } finally {
        setItemsLoading(false)
      }
    }

    if (showAddressForm) {
      // Prevent background scrolling when modal is open
      document.body.style.overflow = "hidden"
    } else {
      // Restore scrolling when modal is closed
      document.body.style.overflow = "unset"
    }

    // Cleanup function to restore scrolling when component unmounts
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [showAddressForm])

  useEffect(() => {
    if (isOwner) fetchOwnerItems()
    async function fetchOwnerItems() {
      try {
        const stored = JSON.parse(localStorage.getItem('user')) || {}
        const token = localStorage.getItem('token')
        const uid = stored._id || stored.id || null
        if (!uid) return
        setItemsLoading(true)

        // try a few common endpoints
        let res = await fetch(`http://localhost:5000/api/items/user/${uid}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })

        if (!res.ok) {
          res = await fetch(`http://localhost:5000/api/items?owner=${uid}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          })
        }

        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data)) setOwnerItems(data)
          else setOwnerItems([])
        } else {
          setOwnerItems([])
        }
      } catch (err) {
        console.error('Owner items fetch error', err)
        setOwnerItems([])
      } finally {
        setItemsLoading(false)
      }
    }
  }, [isOwner])



  // Handle save click - send update request to backend
  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem("token")
      const user = JSON.parse(localStorage.getItem("user"))

      if (!token) {
        toast.error("You must be logged in")
        return
      }

      const updatePayload = {
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        addresses: profileData.address,
      }

      const res = await fetch(`http://localhost:5000/api/user/update/${user._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatePayload),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.message || "Update failed")

      toast.success("Profile updated successfully")
      localStorage.setItem("user", JSON.stringify(data.user))
      setIsEditing(false)
    } catch (error) {
      toast.error(error.message || "Failed to update profile")
    }
  }

  const handleSaveAddress = () => {
    if (!editingAddress) return

    let newAddresses
    if (editingAddress._id) {
      // update existing address
      newAddresses = profileData.addresses.map((addr) => (addr._id === editingAddress._id ? editingAddress : addr))
    } else {
      // add new address - generate temp id for React keys if needed
      newAddresses = [...profileData.addresses, { ...editingAddress, _id: Date.now().toString() }]
    }

    setProfileData({ ...profileData, addresses: newAddresses })
    setShowAddressForm(false)
    setEditingAddress(null)
  }

  // Delete address
  const handleDeleteAddress = (id) => {
    const newAddresses = profileData.addresses.filter((addr) => addr._id !== id)
    setProfileData({ ...profileData, addresses: newAddresses })
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "text-green-400"
      case "shipped":
        return "text-blue-400"
      case "processing":
        return "text-yellow-400"
      case "cancelled":
        return "text-red-400"
      case "pending":
        return "text-orange-400"
      default:
        return "text-gray-400"
    }
  }

  const getPaymentStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "text-green-400"
      case "pending":
        return "text-yellow-400"
      case "failed":
        return "text-red-400"
      default:
        return "text-gray-400"
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatPrice = (price) => {
    return `Rs. ${price?.toLocaleString()}`
  }

 

  const tabs = [
    { id: "overview", label: "Overview", icon: User },
    { id: "listing", label: "My Listing", icon: Package },
  ]

  if (loading) {
    return (
      <div className="bg-[#162337] text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-30 mx-auto mb-4"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#162337] text-white min-h-screen">
      {/* Header */}
      <div className="bg-[#0f1420] border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">My Account</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="outline" className="border-gray-600 hover:bg-gray-800 bg-transparent">
                  <Home className="h-4 w-4 mr-2" />
                  Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-[#0f1420] rounded-lg p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-800">
                <div className="w-16 h-16 bg-[#1a1f2c] rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold">{profileData.name}</h3>
                </div>
              </div>

              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                          activeTab === tab.id ? "bg-accent text-black" : "hover:bg-[#1a1f2c] text-gray-300"
                        }`}
                    >
                      <Icon className="h-5 w-5" />
                      {tab.label}
                      {tab.id === "orders" && orders.length > 0 && (
                        <span className="ml-auto bg-gray-600 text-white text-xs px-2 py-1 rounded-full">
                          {orders.length}
                        </span>
                      )}
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Profile Information */}
                <div className="bg-[#0f1420] rounded-lg p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Profile Information</h2>
                    {!isEditing ? (
                      <Button
                        onClick={() => setIsEditing(true)}
                        variant="outline"
                        className="border-gray-600 hover:bg-gray-800"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button onClick={handleSaveProfile} size="sm" className="btn-accent">
                          <Save className="h-4 w-4 mr-2" />
                          Save
                        </Button>
                        <Button
                          onClick={handleCancelEdit}
                          variant="outline"
                          size="sm"
                          className="border-gray-600 bg-transparent"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Name</label>
                      <Input
                        name="profile-name" // Unique name to avoid conflicts
                        value={profileData.name}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            name: e.target.value,
                          })
                        }
                        disabled={!isEditing}
                        autoComplete="off" // Disable autocomplete on background form
                        className={!isEditing ? "bg-[#1a1f2c] border-gray-700" : ""}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <Input
                        name="profile-email" // Unique name to avoid conflicts
                        value={profileData.email}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            email: e.target.value,
                          })
                        }
                        disabled={!isEditing}
                        autoComplete="off" // Disable autocomplete on background form
                        className={!isEditing ? "bg-[#1a1f2c] border-gray-700" : ""}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Phone</label>
                      <Input
                        name="profile-phone" // Unique name to avoid conflicts
                        value={profileData.phone}
                        maxLength={10}
                        onChange={(e) => {
                          if (/^\d*$/.test(e.target.value)) {
                            setProfileData({
                              ...profileData,
                              phone: e.target.value,
                            })
                          }
                        }}
                        disabled={!isEditing}
                        autoComplete="off" // Disable autocomplete on background form
                        className={!isEditing ? "bg-[#1a1f2c] border-gray-700" : ""}
                      />
                    </div>

                    {/* Address part */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium mb-2">Address</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* {profileData.address.map((address) => (
                          <div key={address._id} className="bg-[#1a1f2c] rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              
                            </div>
                            <div className="text-sm space-y-1 mb-4">
                              <div className="font-medium">{address.name}</div>
                              <div>{address.street}</div>
                              <div>
                                {address.city}, {address.district} 
                              </div>
                              <div>{address.country}</div>
                            </div>
                            {isEditing && (
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="border-gray-600 bg-transparent"
                                  onClick={() => {
                                    setEditingAddress(address)
                                    setShowAddressForm(true)
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                  Edit
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="border-gray-600 bg-transparent"
                                  onClick={() => handleDeleteAddress(address._id)}
                                >
                                  Delete
                                </Button>
                              </div>
                            )}
                          </div>
                        ))} */}
                      </div>

                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  
                  
                </div>

                {/* Role-specific Tools */}
                <div className="bg-[#0f1420] rounded-lg p-6">
                  <h2 className="text-xl font-semibold mb-4">Your Tools</h2>
                  <div className="flex flex-col md:flex-row gap-4">
                    {isOwner && (
                      <div className="flex-1 bg-[#1a1f2c] rounded-lg p-4">
                        <h3 className="font-semibold mb-2">Owner Tools</h3>
                        <p className="text-sm text-gray-400 mb-4">Manage your listings and bookings received.</p>
                        <div className="flex flex-wrap gap-2">
                          <Link to="/owner/listings">
                            <Button className="btn-accent">My Listings</Button>
                          </Link>
                          <Link to="/owner/bookings">
                            <Button variant="outline" className="border-gray-600 bg-transparent">
                              Bookings Received
                            </Button>
                          </Link>
                          <Link to="/owner/new">
                            <Button variant="outline" className="border-gray-600 bg-transparent">
                              Add New Listing
                            </Button>
                          </Link>
                        </div>
                      </div>
                    )}

                    {isRenter && (
                      <div className="flex-1 bg-[#1a1f2c] rounded-lg p-4">
                        <h3 className="font-semibold mb-2">Renter Tools</h3>
                        <p className="text-sm text-gray-400 mb-4">Quick access to your bookings and saved items.</p>
                        <div className="flex flex-wrap gap-2">
                          <Link to="/bookings">
                            <Button className="btn-accent">My Bookings</Button>
                          </Link>
                          <Link to="/saved">
                            <Button variant="outline" className="border-gray-600 bg-transparent">
                              Saved Items
                            </Button>
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                
              </div>
            )}

            

            {/* Address Form Modal */}
            {showAddressForm && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
                onClick={(e) => {
                  // Close modal when clicking on backdrop
                  if (e.target === e.currentTarget) {
                    setShowAddressForm(false)
                    setEditingAddress(null)
                  }
                }}
              >
                <div
                  className="bg-[#0f1420] rounded-lg p-6 w-96 max-h-[90vh] overflow-y-auto border border-gray-700"
                  onClick={(e) => e.stopPropagation()} // Prevent modal from closing when clicking inside
                >
                  <h3 className="text-lg font-semibold mb-4">
                    {editingAddress._id ? "Edit Address" : "Add New Address"}
                  </h3>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      handleSaveAddress()
                    }}
                    className="space-y-4"
                    autoComplete="on" // Enable autocomplete for this form only
                  >
                    <div>
                      <label className="block text-sm font-medium mb-1">Type</label>
                      <Input
                        name="address-type" // Unique name for autocomplete
                        value={editingAddress.type}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            type: e.target.value,
                          })
                        }
                        placeholder="Home, Office, etc."
                        autoComplete="off" // Disable autocomplete for this field
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Name</label>
                      <Input
                        name="address-name" // Unique name for autocomplete
                        value={user.name}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            name: e.target.value,
                          })
                        }
                        placeholder="Full name"
                        autoComplete="name" // Enable name autocomplete
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Street</label>
                      <Input
                        name="address-street" // Unique name for autocomplete
                        value={editingAddress.street}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            street: e.target.value,
                          })
                        }
                        placeholder="Street address"
                        autoComplete="street-address" // Enable street address autocomplete
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">City</label>
                      <Input
                        name="address-city" // Unique name for autocomplete
                        value={editingAddress.city}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            city: e.target.value,
                          })
                        }
                        placeholder="City"
                        autoComplete="address-level2" // Enable city autocomplete
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">District</label>
                      <Input
                        name="address-district" // Unique name for autocomplete
                        value={editingAddress.district}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            district: e.target.value,
                          })
                        }
                        placeholder="District"
                        autoComplete="address-level1" // Enable state/district autocomplete
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Zip Code</label>
                      <Input
                        name="address-zipcode" // Unique name for autocomplete
                        value={editingAddress.zipCode}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            zipCode: e.target.value,
                          })
                        }
                        placeholder="Zip code"
                        autoComplete="postal-code" // Enable postal code autocomplete
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Country</label>
                      <Input
                        name="address-country" // Unique name for autocomplete
                        value={editingAddress.country}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            country: e.target.value,
                          })
                        }
                        placeholder="Country"
                        autoComplete="country-name" // Enable country autocomplete
                        required
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="isDefault"
                        name="address-default" // Unique name
                        checked={editingAddress.isDefault}
                        onChange={(e) =>
                          setEditingAddress({
                            ...editingAddress,
                            isDefault: e.target.checked,
                          })
                        }
                        className="rounded"
                      />
                      <label htmlFor="isDefault" className="text-sm">
                        Set as default address
                      </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowAddressForm(false)
                          setEditingAddress(null)
                        }}
                        className="border-gray-600 bg-transparent"
                      >
                        Cancel
                      </Button>
                      <Button type="submit" className="btn-accent">
                        Save Address
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {activeTab === "listing" && (
              <div className="space-y-6">
                <div className="bg-[#0f1420] rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">My Listings</h2>
                    <Link to="/add-item">
                      <Button className="btn-accent">Add Item</Button>
                    </Link>
                  </div>

                  {itemsLoading ? (
                    <div className="text-sm text-gray-400">Loading your items...</div>
                  ) : ownerItems.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <p className="mb-4">You haven't added any items yet.</p>
                      <Link to="/add-item">
                        <Button className="btn-accent">Add your first item</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {ownerItems.map((it) => (
                        <div key={it._id || it.id} className="bg-[#1a1f2c] rounded-lg p-4">
                          <div className="h-36 bg-gray-800 mb-3 flex items-center justify-center overflow-hidden">
                            {it.images && it.images.length ? (
                              <img src={it.images[0]} alt={it.name} className="object-cover w-full h-full" />
                            ) : (
                              <div className="text-gray-400">No image</div>
                            )}
                          </div>
                          <h3 className="font-semibold">{it.name}</h3>
                          <p className="text-sm text-gray-400">Rs. {it.price}</p>
                          <div className="mt-3 flex items-center gap-2">
                            <Link to={`/item/${it._id || it.id}`}>
                              <Button variant="outline" className="border-gray-600">View</Button>
                            </Link>
                            <Button variant="outline" className="border-gray-600">Edit</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserProfile
