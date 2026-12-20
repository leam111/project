import { useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "./supabaseClient"
import "./Settings.css"

const Settings = ({ session }) => {
  const [copied, setCopied] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const email = session?.user?.email || "Member"
  const provider = session?.user?.app_metadata?.provider || "email"
  const userId = session?.user?.id || ""
  const shortId = userId ? `${userId.slice(0, 8)}…` : "—"
  const initials = email.slice(0, 2).toUpperCase()

  const handleCopyEmail = async () => {
    if (!session?.user?.email) return
    try {
      await navigator.clipboard.writeText(session.user.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await supabase.auth.signOut()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="settings-shell">
      <div className="settings-plaid-bg" aria-hidden="true" />

      <div className="settings-container">
        <header className="settings-header">
          <div className="settings-title-block">
            <span className="settings-eyebrow">
              <span className="settings-sparkle" aria-hidden="true">✦</span>
              CLIENT SUITE · PREFERENCES
            </span>
            <h1 className="settings-heading">Settings</h1>
          </div>

          <nav className="settings-nav" aria-label="Wardrobe navigation">
            <Link to="/" className="settings-pill">← My Closet</Link>
            <Link to="/shuffle" className="settings-pill">Shuffle</Link>
            <Link to="/looks" className="settings-pill settings-pill-soft">My Looks ♡</Link>
          </nav>
        </header>

        <section className="settings-grid" aria-label="Account settings">
          <article className="atelier-panel profile-card">
            <div className="profile-top">
              <div className="atelier-monogram" aria-hidden="true">
                {initials}
              </div>
              <div className="profile-meta">
                <span className="panel-kicker">ACTIVE MEMBER</span>
                <h2 className="panel-title">Account</h2>
                <p className="profile-email" title={email}>
                  {email}
                </p>
              </div>
            </div>

            <dl className="meta-list">
              <div className="meta-row">
                <dt>Sign-in method</dt>
                <dd className="mono-pill">{provider}</dd>
              </div>
              
              <div className="meta-row">
                <dt>Session status</dt>
                <dd className="status-pill">
                  <span className="status-dot" aria-hidden="true" />
                  Authenticated
                </dd>
              </div>
            </dl>

            <div className="profile-actions">
              <button
                type="button"
                className="btn-secondary-atelier"
                onClick={handleCopyEmail}
              >
                {copied ? "Email copied ✓" : "Copy email"}
              </button>
            </div>
          </article>

          <article className="atelier-panel session-card">
            <span className="panel-kicker">WARDROBE SESSION</span>
            <h2 className="panel-title">Sign out</h2>
            <p className="panel-copy">
              End this session on your current device. Your uploaded cutouts,
              color tags, and saved looks stay safely stored in your closet.
            </p>

            <div className="session-footer">
              <button
                type="button"
                className="btn-signout"
                onClick={handleSignOut}
                disabled={signingOut}
              >
                {signingOut ? "Signing out..." : "Logout"}
              </button>
            </div>
          </article>
        </section>
      </div>
    </div>
  )
}

export default Settings
