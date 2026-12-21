import { Link } from "react-router-dom"
import "./Landing.css"
import LandingDemo from "./LandingDemo"
import { TOPS, BOTTOMS, SHOES, PieceSvg } from "./demoPieces"

const STEPS = [
  {
    number: "01",
    title: "Upload",
    text: "Snap a piece on your bed, floor, or hanger. No studio lighting required.",
  },
  {
    number: "02",
    title: "Cut out",
    text: "Backgrounds lift away automatically so every garment lands as a crisp studio plate.",
  },
  {
    number: "03",
    title: "Shuffle",
    text: "Pair tops, bottoms, and shoes. Lock the anchor piece, spin the rest, save the look.",
  },
  {
    number: "04",
    title: "Ask the stylist",
    text: "Soon: name the occasion and let an AI stylist compose outfits from your own rack.",
    soon: true,
  },
]

const scrollToDemo = () => {
  const demo = document.getElementById("demo")
  if (demo) demo.scrollIntoView({ behavior: "smooth", block: "start" })
}

const Landing = () => {
  return (
    <div className="lp-shell">
      <div className="lp-plaid" aria-hidden="true" />

      <header className="lp-top">
        <Link to="/" className="lp-brand">
          <span className="lp-brand-mark" aria-hidden="true">✦</span>
          <span>Atelier</span>
        </Link>
        <nav className="lp-top-links" aria-label="Account">
          <Link to="/login" className="lp-link">Log in</Link>
          <Link to="/register" className="lp-btn lp-btn-small">Create my closet</Link>
        </nav>
      </header>

      <main className="lp-main">
        <section className="lp-hero">
          <div className="lp-hero-text">
            <span className="lp-eyebrow">
              <span className="lp-sparkle" aria-hidden="true">✦</span>
              BEVERLY HILLS · DIGITAL WARDROBE
            </span>
            <h1 className="lp-title">
              Never say <em>“I have nothing to wear”</em> again.
            </h1>
            <p className="lp-pitch">
              Photograph your clothes, watch messy backgrounds vanish, and shuffle
              tops, bottoms, and shoes until an outfit clicks. Save every look
              worth repeating.
            </p>
            <div className="lp-actions">
              <button type="button" className="lp-btn" onClick={scrollToDemo}>
                ✦ Try the demo
              </button>
              <Link to="/register" className="lp-btn lp-btn-ghost">
                Create my closet
              </Link>
            </div>
            <p className="lp-hero-note">
              Instant cutout previews · Lock-and-shuffle rack · Free archive
            </p>
          </div>

          <div className="lp-hero-art" aria-hidden="true">
            <div className="lp-art-card">
              <div className="lp-art-meta">
                <span>LOOK NO. 01</span>
                <span className="lp-art-pill">AUTO RACK</span>
              </div>
              <div className="lp-art-stack">
                <div className="lp-art-piece">
                  <PieceSvg piece={TOPS[0]} />
                </div>
                <div className="lp-art-piece">
                  <PieceSvg piece={BOTTOMS[1]} />
                </div>
                <div className="lp-art-piece lp-art-wide">
                  <PieceSvg piece={SHOES[0]} />
                </div>
              </div>
              <div className="lp-art-caption">
                <span>{TOPS[0]?.name || "Statement Top"}</span>
                <span>·</span>
                <span>{BOTTOMS[1]?.name || "Tailored Bottom"}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section" id="demo">
          <div className="lp-section-head">
            <span className="lp-eyebrow">
              <span className="lp-sparkle" aria-hidden="true">✦</span>
              INTERACTIVE PREVIEW · NO ACCOUNT NEEDED
            </span>
            <h2 className="lp-h2">Shuffle a tiny closet</h2>
            <p className="lp-lead">
              Swap tops, bottoms, and shoes with the arrows, lock your favorite
              piece, and hit Surprise me to test the pairing engine.
            </p>
          </div>
          <LandingDemo />
        </section>

        <section className="lp-section">
          <div className="lp-section-head">
            <span className="lp-eyebrow">HOW IT WORKS</span>
            <h2 className="lp-h2">From camera roll to lookbook in four steps</h2>
          </div>
          <ol className="lp-steps">
            {STEPS.map((step) => (
              <li className={step.soon ? "lp-step is-soon" : "lp-step"} key={step.number}>
                <span className="lp-step-number">{step.number}</span>
                <h3 className="lp-step-title">{step.title}</h3>
                <p className="lp-step-text">{step.text}</p>
                {step.soon && <span className="lp-soon">coming soon</span>}
              </li>
            ))}
          </ol>
        </section>

        <section className="lp-final">
          <span className="lp-eyebrow">
            <span className="lp-sparkle" aria-hidden="true">✦</span>
            READY WHEN YOUR RACK IS
          </span>
          <h2 className="lp-final-title">Your wardrobe, finally edited.</h2>
          <p className="lp-lead">
            Free to start. Your photos stay yours, and you can edit or wipe your
            archive anytime.
          </p>
          <div className="lp-actions lp-actions-center">
            <Link to="/register" className="lp-btn">Start my closet</Link>
            <button type="button" className="lp-btn lp-btn-ghost" onClick={scrollToDemo}>
              Back to demo
            </button>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <span>Atelier · Digital Wardrobe &amp; Lookbook</span>
        <Link to="/login" className="lp-link">Log in</Link>
      </footer>
    </div>
  )
}

export default Landing
