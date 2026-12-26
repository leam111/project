import { useState, useRef, useEffect } from "react"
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
    text: "Tell the AI stylist your plans in the chat. It builds looks from your own rack, and you save the ones you love.",
  },
]

const SAMPLE_PROMPTS = [
  "I have a date tonight and it is raining",
  "Something comfy for a work day",
  "A cute look for a birthday party",
]

const INITIAL_THREAD = [
  {
    id: "init-user",
    role: "user",
    text: "I have a date tonight and it is raining",
  },
  {
    id: "init-bot",
    role: "bot",
    text: "Have a wonderful rainy date night! Here is a cozy look for you.",
    title: "Cozy Rain Date",
    occasion: "date night",
    top: TOPS[0],
    bottom: BOTTOMS[1],
    shoes: SHOES[0],
    reason:
      "A warm top with a dark bottom keeps you cozy, and the shoes can handle a rainy walk.",
  },
]

const buildSampleReply = (prompt) => {
  const lower = prompt.toLowerCase()

  if (lower.includes("work") || lower.includes("office") || lower.includes("comfy")) {
    return {
      text: "Polished yet effortless for a full day on the move. Here is a look from the sample rack:",
      title: "Effortless Desk-to-Dinner",
      occasion: "work day",
      top: TOPS[1] || TOPS[0],
      bottom: BOTTOMS[1] || BOTTOMS[0],
      shoes: SHOES[1] || SHOES[0],
      reason:
        "Clean lines keep things put-together while easy-wearing pieces stay comfortable all day.",
    }
  }

  if (lower.includes("birthday") || lower.includes("party") || lower.includes("cute")) {
    return {
      text: "Main-character energy for a celebration! Try this combo from the sample rack:",
      title: "Birthday Sparkle",
      occasion: "party",
      top: TOPS[0],
      bottom: BOTTOMS[0],
      shoes: SHOES[0],
      reason:
        "A standout top balanced with a classic bottom and statement shoes makes photos pop.",
    }
  }

  return {
    text: "Love the plan! Here is a styled look built from the sample rack for that vibe:",
    title: "Curated Day Look",
    occasion: "everyday",
    top: TOPS[0],
    bottom: BOTTOMS[1] || BOTTOMS[0],
    shoes: SHOES[0],
    reason:
      "Balanced proportions and easy layering make this combination ready right out of the closet.",
  }
}

const scrollToDemo = () => {
  const demo = document.getElementById("demo")
  if (demo) demo.scrollIntoView({ behavior: "smooth", block: "start" })
}

const Landing = () => {
  const [thread, setThread] = useState(INITIAL_THREAD)
  const [draft, setDraft] = useState("")
  const [typing, setTyping] = useState(false)
  const [likedIds, setLikedIds] = useState({})
  const threadRef = useRef(null)
  const replyTimer = useRef(null)

  useEffect(() => {
    const el = threadRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [thread, typing])

  useEffect(() => {
    return () => {
      if (replyTimer.current) clearTimeout(replyTimer.current)
    }
  }, [])

  const runPrompt = (rawText) => {
    const clean = rawText.trim()
    if (!clean || typing) return

    const userMsg = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: "user",
      text: clean,
    }

    setThread((prev) => [...prev, userMsg])
    setDraft("")
    setTyping(true)

    replyTimer.current = setTimeout(() => {
      const reply = buildSampleReply(clean)
      setThread((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "bot",
          ...reply,
        },
      ])
      setTyping(false)
    }, 550)
  }

  const handleChatSubmit = (event) => {
    event.preventDefault()
    runPrompt(draft)
  }

  const handleResetDemoChat = () => {
    if (replyTimer.current) clearTimeout(replyTimer.current)
    setTyping(false)
    setThread(INITIAL_THREAD)
    setLikedIds({})
    setDraft("")
  }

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

        {/* Interactive AI stylist preview */}
        <section className="lp-section">
          <div className="lp-section-head">
            <span className="lp-eyebrow">
              <span className="lp-sparkle" aria-hidden="true">✦</span>
              MEET YOUR AI STYLIST
            </span>
            <h2 className="lp-h2">Tell it your plans, get your outfit</h2>
            <p className="lp-lead">
              Write what you are up to, like “date tonight, it is raining”. The
              stylist builds looks from the pieces you really own and tells you
              why they work. Save the ones you love.
            </p>
          </div>

          <div className="lp-chat" aria-label="Interactive preview of the AI stylist chat">
            <div className="lp-chat-bar">
              <span className="lp-chat-title">
                <span className="lp-sparkle" aria-hidden="true">✦</span> Your Stylist
              </span>
              <div className="lp-chat-bar-right">
                <span className="lp-chat-tag">LIVE PREVIEW</span>
                {thread.length > INITIAL_THREAD.length && (
                  <button
                    type="button"
                    className="lp-chat-reset"
                    onClick={handleResetDemoChat}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="lp-chat-prompts">
              {SAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="lp-chat-chip"
                  onClick={() => runPrompt(prompt)}
                  disabled={typing}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="lp-chat-body" ref={threadRef}>
              {thread.map((item) => {
                if (item.role === "user") {
                  return (
                    <div className="lp-chat-row is-user" key={item.id}>
                      <p className="lp-chat-bubble lp-chat-user">{item.text}</p>
                    </div>
                  )
                }

                const isLiked = Boolean(likedIds[item.id])
                return (
                  <div className="lp-chat-reply" key={item.id}>
                    <p className="lp-chat-bubble lp-chat-bot">{item.text}</p>
                    <span className="lp-chat-engine">✦ Styled by AI</span>

                    <article className="lp-chat-look">
                      <header className="lp-chat-look-head">
                        <h3 className="lp-chat-look-title">{item.title}</h3>
                        <span className="lp-chat-badge">{item.occasion}</span>
                      </header>

                      <div className="lp-chat-pair">
                        <div className="lp-chat-slot">
                          <PieceSvg piece={item.top} />
                        </div>
                        <div className="lp-chat-slot">
                          <PieceSvg piece={item.bottom} />
                        </div>
                        <div className="lp-chat-slot">
                          <PieceSvg piece={item.shoes} />
                        </div>
                      </div>

                      <p className="lp-chat-names">
                        {item.top?.name || "Statement Top"} +{" "}
                        {item.bottom?.name || "Tailored Bottom"} +{" "}
                        {item.shoes?.name || "Classic Shoes"}
                      </p>
                      <p className="lp-chat-reason">{item.reason}</p>
                      <button
                        type="button"
                        className="lp-chat-save"
                        onClick={() =>
                          setLikedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                      >
                        {isLiked ? "Liked in preview ♡" : "Save this look ♡"}
                      </button>
                    </article>
                  </div>
                )
              })}

              {typing && (
                <div className="lp-chat-reply">
                  <p className="lp-chat-bubble lp-chat-bot lp-chat-typing">
                    Putting a look together...
                  </p>
                </div>
              )}
            </div>

            <form className="lp-chat-form" onSubmit={handleChatSubmit}>
              <input
                type="text"
                className="lp-chat-input"
                placeholder="Try typing an occasion or weather..."
                maxLength={200}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={typing}
              />
              <button
                type="submit"
                className="lp-chat-send"
                disabled={typing || draft.trim() === ""}
                aria-label="Send message to preview stylist"
              >
                ➤
              </button>
            </form>
          </div>

          <div className="lp-actions lp-actions-center">
            <Link to="/register" className="lp-btn">Meet your stylist</Link>
          </div>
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