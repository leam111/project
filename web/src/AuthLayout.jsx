import { useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import cherVideo from "./assets/cher.mp4"
import "./AuthLayout.css"

const AuthLayout = ({ windowTitle, heading, subheading, children }) => {
  const videoRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const { pathname } = useLocation()
  const isRegister = pathname.includes("register")

  const togglePlayback = () => {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      el.play().catch(() => {})
      setPaused(false)
    } else {
      el.pause()
      setPaused(true)
    }
  }

  return (
    <div className="atelier-stage">
      <div className="atelier-plaid-bg" aria-hidden="true" />

      <div className="atelier-frame">
        <aside className="atelier-lookbook" aria-label="Wardrobe film preview">
          <div className="lookbook-media">
            <video
              ref={videoRef}
              className="lookbook-video"
              src={cherVideo}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
            />
            <div className="lookbook-vignette" />

            <div className="lookbook-topbar">
              <span className="lookbook-tag">
                <i className="live-dot" aria-hidden="true" />
                FALL FASHIONS · ARCHIVE
              </span>
              <button
                type="button"
                className="lookbook-toggle"
                onClick={togglePlayback}
                aria-label={paused ? "Play wardrobe film" : "Pause wardrobe film"}
              >
                {paused ? "Play" : "Pause"}
              </button>
            </div>

            <div className="lookbook-footer">
              <span className="lookbook-kicker">CHER’S WARDROBE</span>
              <p className="lookbook-quote">“Totally crucial.”</p>
              <p className="lookbook-sub">
                Smart outfit shuffling, clean cutouts &amp; saved looks.
              </p>
            </div>
          </div>
        </aside>

        <section className="atelier-auth" aria-label={heading}>
          <div className="atelier-auth-inner">
            <div className="atelier-toprow">
              <span className="atelier-brand">
                <span className="brand-mark" aria-hidden="true">✦</span>
                {windowTitle || "ATELIER.EXE"}
              </span>

              <nav className="atelier-pills" aria-label="Authentication mode">
                <Link
                  to="/login"
                  className={!isRegister ? "pill is-active" : "pill"}
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className={isRegister ? "pill is-active" : "pill"}
                >
                  Sign up
                </Link>
              </nav>
            </div>

            <header className="atelier-header">
              <h1 className="atelier-title">{heading}</h1>
              <p className="atelier-subtitle">{subheading}</p>
            </header>

            {children}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AuthLayout
