import "./Auth.css"
import { APP_NAME } from "./brand"
import WardrobePreview from "./WardrobePreview"

const TICKER = "TOPS ✦ BOTTOMS ✦ SHUFFLE ✦ SAVE LOOKS ✦ SURPRISE ME ✦ "

const AuthLayout = ({ windowTitle, heading, subheading, children }) => (
  <main className="auth-page">
    <svg className="auth-bg" aria-hidden="true">
      <defs>
        <pattern id="spots" width="120" height="120" patternUnits="userSpaceOnUse">
          <rect width="120" height="120" fill="#fff0f6" />
          <g fill="#ffb3d1" stroke="#3b2a20" strokeWidth="2">
            <ellipse cx="24" cy="22" rx="15" ry="9" transform="rotate(-30 24 22)" />
            <ellipse cx="84" cy="16" rx="12" ry="8" transform="rotate(25 84 16)" />
            <ellipse cx="60" cy="58" rx="16" ry="10" transform="rotate(-10 60 58)" />
            <ellipse cx="18" cy="84" rx="13" ry="8" transform="rotate(40 18 84)" />
            <ellipse cx="100" cy="76" rx="14" ry="9" transform="rotate(-35 100 76)" />
            <ellipse cx="62" cy="108" rx="11" ry="7" transform="rotate(15 62 108)" />
          </g>
          <g fill="#3b2a20">
            <ellipse cx="28" cy="24" rx="6" ry="3" transform="rotate(-30 28 24)" />
            <ellipse cx="87" cy="18" rx="5" ry="3" transform="rotate(25 87 18)" />
            <ellipse cx="64" cy="60" rx="7" ry="3" transform="rotate(-10 64 60)" />
            <ellipse cx="22" cy="86" rx="5" ry="3" transform="rotate(40 22 86)" />
            <ellipse cx="104" cy="78" rx="6" ry="3" transform="rotate(-35 104 78)" />
            <ellipse cx="65" cy="110" rx="5" ry="3" transform="rotate(15 65 110)" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#spots)" />
    </svg>

    <div className="auth-window">
      <div className="titlebar">
        <span className="titlebar-text">
          {windowTitle}
          <span className="cursor">_</span>
        </span>
        <span className="titlebar-buttons" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>

      <div className="auth-body">
        <WardrobePreview />
        <section className="auth-panel">
          <p className="brand">{APP_NAME}</p>
          <h1 className="auth-heading">{heading}</h1>
          <p className="muted">{subheading}</p>
          {children}
        </section>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <span>{TICKER.repeat(4)}</span>
          <span>{TICKER.repeat(4)}</span>
        </div>
      </div>
    </div>
  </main>
)

export default AuthLayout