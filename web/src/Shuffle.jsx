import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import "./Shuffle.css"
import { API_URL } from "./api"
import Carousel from "./Carousel"
import { OCCASIONS } from "./occasions"

const Chevron = ({ direction }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
)

const randomOther = (length, current) => {
  if (length <= 1) return 0
  let next = Math.floor(Math.random() * (length - 1))
  if (next >= current) next += 1
  return next
}

const Shuffle = ({ session }) => {
  const [items, setItems] = useState([])
  const [loadingItems, setLoadingItems] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [topIndex, setTopIndex] = useState(0)
  const [bottomIndex, setBottomIndex] = useState(0)
  const [shoesIndex, setShoesIndex] = useState(0)
  const [topLocked, setTopLocked] = useState(false)
  const [bottomLocked, setBottomLocked] = useState(false)
  const [shoesLocked, setShoesLocked] = useState(false)
  const [skipShoes, setSkipShoes] = useState(false)
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [lookName, setLookName] = useState("")
  const [occasion, setOccasion] = useState("")

  const tops = items.filter((item) => item.category === "top")
  const bottoms = items.filter((item) => item.category === "bottom")
  const shoes = items.filter((item) => item.category === "shoes")

  const currentTop = tops[topIndex]
  const currentBottom = bottoms[bottomIndex]
  const currentShoes = skipShoes ? undefined : shoes[shoesIndex]

  const shoesFrozen = shoes.length === 0 || skipShoes || shoesLocked

  const nextTop = () => {
    if (!tops.length) return
    setTopIndex((prev) => (prev + 1) % tops.length)
  }
  const prevTop = () => {
    if (!tops.length) return
    setTopIndex((prev) => (prev - 1 + tops.length) % tops.length)
  }

  const nextBottom = () => {
    if (!bottoms.length) return
    setBottomIndex((prev) => (prev + 1) % bottoms.length)
  }
  const prevBottom = () => {
    if (!bottoms.length) return
    setBottomIndex((prev) => (prev - 1 + bottoms.length) % bottoms.length)
  }

  const nextShoes = () => {
    if (!shoes.length) return
    setShoesIndex((prev) => (prev + 1) % shoes.length)
  }
  const prevShoes = () => {
    if (!shoes.length) return
    setShoesIndex((prev) => (prev - 1 + shoes.length) % shoes.length)
  }

  const saveLook = async () => {
    if (!currentTop || !currentBottom) return
    setSaving(true)
    try {
      const response = await fetch(`${API_URL}/outfits`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          top_id: currentTop.id,
          bottom_id: currentBottom.id,
          shoes_id: currentShoes ? currentShoes.id : null,
          name: lookName,
          occasion: occasion,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        setMessage(data.detail)
        if (response.status === 409) {
          setSaved(true)
        }
        return
      }
      setMessage("saved ♡")
      setSaved(true)
    } catch (error) {
      setMessage("something went wrong, please try again")
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    setMessage("")
    setSaved(false)
    setLookName("")
    setOccasion("")
  }, [topIndex, bottomIndex, shoesIndex, skipShoes])

  const loadItems = async () => {
    try {
      const response = await fetch(`${API_URL}/getAll`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      if (!response.ok) {
        setLoadError("could not load your closet, please try again")
        return
      }
      const data = await response.json()
      setItems(data)
      setLoadError("")
    } catch (error) {
      setLoadError("could not reach the server, please try again")
    } finally {
      setLoadingItems(false)
    }
  }

  useEffect(() => {
    if (session) loadItems()
  }, [session])

  const surprise = () => {
    if (!topLocked && tops.length) {
      setTopIndex(randomOther(tops.length, topIndex))
    }
    if (!bottomLocked && bottoms.length) {
      setBottomIndex(randomOther(bottoms.length, bottomIndex))
    }
    if (!shoesFrozen) {
      setShoesIndex(randomOther(shoes.length, shoesIndex))
    }
  }

  const everythingFrozen = topLocked && bottomLocked && shoesFrozen

  return (
    <div className="shuffle-shell">
      <div className="shuffle-plaid-bg" aria-hidden="true" />

      <div className="shuffle-container">
        <header className="shuffle-header">
          <div className="shuffle-title-block">
            <span className="shuffle-eyebrow">
              <span className="shuffle-sparkle" aria-hidden="true">✦</span>
              AUTO DRESS · STUDIO
            </span>
            <h1 className="shuffle-title">Shuffle</h1>
            {!loadingItems && !loadError && (
              <div className="shuffle-stats">
                <span><strong>{tops.length}</strong> tops</span>
                <span className="dot" aria-hidden="true">·</span>
                <span><strong>{bottoms.length}</strong> bottoms</span>
                <span className="dot" aria-hidden="true">·</span>
                <span><strong>{shoes.length}</strong> shoes</span>
              </div>
            )}
          </div>


        </header>

        {loadingItems && (
          <div className="shuffle-empty">
            <p>Pulling racks from your closet...</p>
          </div>
        )}

        {loadError && (
          <div className="shuffle-empty">
            <p className="shuffle-error">{loadError}</p>
            <button className="lock-btn" onClick={loadItems}>try again</button>
          </div>
        )}

        {!loadingItems && !loadError && (
          <>
            <section className="stage" aria-label="Outfit rack">
              <article className={topLocked ? "piece locked" : "piece"}>
                <div className="piece-top">
                  <span className="piece-label">01 · TOP</span>
                  <span className="piece-counter">
                    {tops.length ? `${topIndex + 1} / ${tops.length}` : "0 / 0"}
                  </span>
                </div>

                <div className="carousel-wrap">
                  {tops.length > 0 && (
                    <button
                      className="arrow-btn"
                      onClick={prevTop}
                      disabled={topLocked}
                      aria-label="previous top"
                    >
                      <Chevron direction="left" />
                    </button>
                  )}

                  <div className="carousel-frame">
                    <Carousel items={tops} index={topIndex} />
                  </div>

                  {tops.length > 0 && (
                    <button
                      className="arrow-btn"
                      onClick={nextTop}
                      disabled={topLocked}
                      aria-label="next top"
                    >
                      <Chevron direction="right" />
                    </button>
                  )}
                </div>

                <div className="piece-footer">
                  {currentTop ? (
                    <p className="piece-name">{currentTop.name}</p>
                  ) : (
                    <p className="empty-msg">
                      add a top in <Link to="/">your closet</Link> first
                    </p>
                  )}

                  <button
                    className={topLocked ? "lock-btn is-locked" : "lock-btn"}
                    onClick={() => setTopLocked(!topLocked)}
                  >
                    {topLocked ? "🔒 Kept" : "🔓 Keep this"}
                  </button>
                </div>
              </article>

              <article className={bottomLocked ? "piece locked" : "piece"}>
                <div className="piece-top">
                  <span className="piece-label">02 · BOTTOM</span>
                  <span className="piece-counter">
                    {bottoms.length ? `${bottomIndex + 1} / ${bottoms.length}` : "0 / 0"}
                  </span>
                </div>

                <div className="carousel-wrap">
                  {bottoms.length > 0 && (
                    <button
                      className="arrow-btn"
                      onClick={prevBottom}
                      disabled={bottomLocked}
                      aria-label="previous bottom"
                    >
                      <Chevron direction="left" />
                    </button>
                  )}

                  <div className="carousel-frame">
                    <Carousel items={bottoms} index={bottomIndex} />
                  </div>

                  {bottoms.length > 0 && (
                    <button
                      className="arrow-btn"
                      onClick={nextBottom}
                      disabled={bottomLocked}
                      aria-label="next bottom"
                    >
                      <Chevron direction="right" />
                    </button>
                  )}
                </div>

                <div className="piece-footer">
                  {currentBottom ? (
                    <p className="piece-name">{currentBottom.name}</p>
                  ) : (
                    <p className="empty-msg">
                      add a bottom in <Link to="/">your closet</Link> first
                    </p>
                  )}

                  <button
                    className={bottomLocked ? "lock-btn is-locked" : "lock-btn"}
                    onClick={() => setBottomLocked(!bottomLocked)}
                  >
                    {bottomLocked ? "🔒 Kept" : "🔓 Keep this"}
                  </button>
                </div>
              </article>

              <article
                className={
                  shoesLocked ? "piece locked" : skipShoes ? "piece skipped" : "piece"
                }
              >
                <div className="piece-top">
                  <span className="piece-label">03 · SHOES</span>
                  <span className="piece-counter">
                    {shoes.length ? `${shoesIndex + 1} / ${shoes.length}` : "0 / 0"}
                  </span>
                </div>

                <div className="carousel-wrap">
                  {shoes.length > 0 && !skipShoes && (
                    <button
                      className="arrow-btn"
                      onClick={prevShoes}
                      disabled={shoesLocked}
                      aria-label="previous shoes"
                    >
                      <Chevron direction="left" />
                    </button>
                  )}

                  <div className="carousel-frame">
                    {skipShoes ? (
                      <p className="empty-msg">no shoes in this look</p>
                    ) : (
                      <Carousel items={shoes} index={shoesIndex} />
                    )}
                  </div>

                  {shoes.length > 0 && !skipShoes && (
                    <button
                      className="arrow-btn"
                      onClick={nextShoes}
                      disabled={shoesLocked}
                      aria-label="next shoes"
                    >
                      <Chevron direction="right" />
                    </button>
                  )}
                </div>

                <div className="piece-footer">
                  {currentShoes ? (
                    <p className="piece-name">{currentShoes.name}</p>
                  ) : shoes.length === 0 ? (
                    <p className="empty-msg">
                      shoes are optional, add some in <Link to="/">your closet</Link>
                    </p>
                  ) : (
                    <p className="empty-msg">shoes skipped</p>
                  )}

                  {shoes.length > 0 && (
                    <div className="piece-buttons">
                      {!skipShoes && (
                        <button
                          className={shoesLocked ? "lock-btn is-locked" : "lock-btn"}
                          onClick={() => setShoesLocked(!shoesLocked)}
                        >
                          {shoesLocked ? "🔒 Kept" : "🔓 Keep"}
                        </button>
                      )}
                      <button
                        className="lock-btn"
                        onClick={() => setSkipShoes(!skipShoes)}
                      >
                        {skipShoes ? "add shoes" : "skip"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            </section>

            <section className="actions" aria-label="Outfit actions">
              <div className="actions-bar">
                {tops.length > 0 && bottoms.length > 0 && (
                  <button
                    className="surprise-btn"
                    onClick={surprise}
                    disabled={everythingFrozen}
                  >
                    ✦ Surprise me
                  </button>
                )}

                {currentTop && currentBottom && (
                  <div className="save-form">
                    <input
                      className="save-input"
                      type="text"
                      maxLength={50}
                      placeholder="name this look (optional)"
                      value={lookName}
                      onChange={(e) => setLookName(e.target.value)}
                      disabled={saving || saved}
                    />
                    <select
                      className="save-input save-select"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      disabled={saving || saved}
                    >
                      <option value="">occasion (optional)</option>
                      {OCCASIONS.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                    <button
                      className="save-btn"
                      onClick={saveLook}
                      disabled={saving || saved}
                    >
                      {saving ? "Saving..." : saved ? "Saved ♡" : "Save this look ♡"}
                    </button>
                  </div>
                )}
              </div>

              {message && (
                <p className={saved ? "save-message is-ok" : "save-message"} role="status">
                  {message}
                </p>
              )}
              <p className="hint">
                Tap “Keep this” on a piece to hold it in place while you shuffle.
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  )
}

export default Shuffle