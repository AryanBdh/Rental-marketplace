"use client"

import { useState, useEffect, useRef } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Menu, X } from "lucide-react"
import Button from "../components/ui/Button"
import toast from "react-hot-toast"

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  const navLinks = [
    { label: "Browse", href: "/browse" },
    { label: "How it works", href: "#" },
    { label: "About", href: "#" },
    { label: "Contact", href: "#" },
  ]

  // derive initials from user's name or email
  const getInitials = (u) => {
    if (!u) return ""
    const name = u.name || ""
    const email = u.email || ""
    if (name.trim()) {
      const parts = name.trim().split(/\s+/)
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return email.slice(0, 2).toUpperCase()
  }

  const initials = getInitials(user)

  // robust admin check: accept role string (case-insensitive), boolean flag, or roles array
  const isAdmin = Boolean(
    user && (
      (typeof user.role === 'string' && user.role.toLowerCase() === 'admin') ||
      user.isAdmin === true ||
      (Array.isArray(user.role) && user.role.map(r => (typeof r === 'string' ? r.toLowerCase() : r)).includes('admin'))
    )
  )

  useEffect(() => {
    // read user from localStorage on mount
    try {
      const raw = localStorage.getItem("user")
      setUser(raw ? JSON.parse(raw) : null)
    } catch (err) {
      setUser(null)
    }

    const onStorage = (e) => {
      if (e.key === "user") {
        try {
          setUser(e.newValue ? JSON.parse(e.newValue) : null)
        } catch (err) {
          setUser(null)
        }
      }
    }

    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  // close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    if (dropdownOpen) document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [dropdownOpen])

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
    setDropdownOpen(false)
    toast.success("Signed out")
    navigate("/")
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <span className="hidden sm:inline font-bold text-lg text-secondary">ANYRENT</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="text-foreground hover:text-primary transition-colors text-sm font-medium"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* CTA Button / User Avatar and Mobile Menu */}
          <div className="flex items-center gap-4 relative">
            {/* If user is signed in show initials avatar, otherwise show Sign In */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen((s) => !s)}
                  className="hidden sm:inline-flex w-9 h-9 rounded-full bg-primary text-white items-center justify-center font-semibold"
                  aria-expanded={dropdownOpen}
                >
                  {initials}
                </button>

                {/* Dropdown */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-44 bg-white rounded shadow-lg text-black z-50">
                    <ul className="py-1">
                      {isAdmin ? (
                        <li>
                          <Link to="/admin" className="w-full text-left px-4 py-2 hover:bg-gray-100">
                          Dashboard</Link>
                        </li>
                      ) : (
                        <li>
                          <Link to="/profile" className="w-full text-left px-4 py-2 hover:bg-gray-100">Profile</Link>
                        </li>
                      )}
                      <li>
                        <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-gray-100">Logout</button>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login">
                <Button className="hidden rounded-lg sm:inline-flex bg-primary hover:bg-secondary text-white">Sign In</Button>
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <nav className="md:hidden pb-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="block px-4 py-2 text-foreground hover:bg-primary hover:text-white rounded-lg transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <div className="px-4">
                {isAdmin && (
                  <div className="mb-2">
                    <Link to="/admin" className="block">
                      <Button className="w-full font-bold bg-primary hover:bg-secondary text-white ">Dashboard</Button>
                    </Link>
                  </div>
                )}
                <button onClick={handleLogout} className="w-full text-left">
                  <Button className="w-full font-bold bg-primary hover:bg-secondary text-white ">Logout</Button>
                </button>
              </div>
            ) : (
              <Link to="/login" className="block px-4">
                <Button className="w-full font-bold bg-primary hover:bg-secondary text-white ">Sign In</Button>
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}

export default Header