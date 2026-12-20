import { useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { supabase } from "./supabaseClient"
import "./AtelierNav.css"

const NAV_ITEMS = [
  { to: "/", label: "My Closet", end: true },
  { to: "/shuffle", label: "Shuffle" },
  { to: "/looks", label: "My Looks ♡" },
  { to: "/settings", label: "Settings" },
]

const AtelierNav = ({ session }) => {
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  if (!session) return null

  const handleLogout = async () => {
    setSigningOut(true)
    try {
      await supabase.auth.signOut()
      navigate("/login", { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="atelier-nav-shell">
      <div className="atelier-nav-inner">
        <NavLink to="/" end className="atelier-brand">
          <span className="atelier-brand-mark" aria-hidden="true">✦</span>
          <span className="atelier-brand-text">Atelier</span>
        </NavLink>

        <nav className="atelier-nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive ? "atelier-nav-link is-active" : "atelier-nav-link"
              }
            >
              {label}
            </NavLink>
          ))}

          <button
            type="button"
            className="atelier-nav-logout"
            onClick={handleLogout}
            disabled={signingOut}
          >
            {signingOut ? "..." : "Logout"}
          </button>
        </nav>
      </div>
    </header>
  )
}

export default AtelierNav
