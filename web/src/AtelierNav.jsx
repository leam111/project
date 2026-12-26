import { useEffect, useState } from "react"
import { NavLink, useLocation, useNavigate } from "react-router-dom"
import { supabase } from "./supabaseClient"
import "./AtelierNav.css"

const NAV_ITEMS = [
  { to: "/closet", label: "My Closet" },
  { to: "/overview", label: "Overview" },
  { to: "/shuffle", label: "Shuffle" },
  { to: "/stylist", label: "Stylist" },
  { to: "/looks", label: "My Looks ♡" },
  { to: "/settings", label: "Settings" },
]

const AtelierNav = ({ session }) => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [signingOut, setSigningOut] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  if (!session) return null

  const handleLogout = async () => {
    setSigningOut(true)
    setMenuOpen(false)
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
        <NavLink to="/closet" className="atelier-brand">          <span className="atelier-brand-mark" aria-hidden="true">✦</span>
          <span className="atelier-brand-text">Atelier</span>
        </NavLink>

        <nav className="atelier-nav-links atelier-nav-desktop" aria-label="Primary navigation">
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

        <button
          type="button"
          className={menuOpen ? "atelier-burger is-open" : "atelier-burger"}
          aria-expanded={menuOpen}
          aria-controls="atelier-mobile-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="atelier-burger-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>

      {menuOpen && (
        <div
          className="atelier-drawer-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <nav
        id="atelier-mobile-drawer"
        className={menuOpen ? "atelier-mobile-drawer is-open" : "atelier-mobile-drawer"}
        aria-label="Mobile navigation"
      >
        <div className="atelier-mobile-links">
          {NAV_ITEMS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                isActive ? "atelier-mobile-link is-active" : "atelier-mobile-link"
              }
            >
              {label}
            </NavLink>
          ))}

          <button
            type="button"
            className="atelier-mobile-logout"
            onClick={handleLogout}
            disabled={signingOut}
          >
            {signingOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      </nav>
    </header>
  )
}

export default AtelierNav
