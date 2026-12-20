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
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
)

const Shuffle = ({ session }) => {
  const [items, setItems] = useState([])
  const [loadingItems, setLoadingItems] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [topIndex, setTopIndex] = useState(0)
  const [bottomIndex, setBottomIndex] = useState(0)
  const [topLocked, setTopLocked] = useState(false)
  const [bottomLocked, setBottomLocked] = useState(false)
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [lookName, setLookName] = useState("")
  const [occasion, setOccasion] = useState("")

  const tops = items.filter(item => item.category === "top")
  const bottoms = items.filter(item => item.category === "bottom")

  const currentTop = tops[topIndex]
  const currentBottom = bottoms[bottomIndex]

  const nextTop = () => setTopIndex((topIndex + 1) % tops.length)
  const prevTop = () => setTopIndex((topIndex - 1 + tops.length) % tops.length)

  const nextBottom = () => setBottomIndex((bottomIndex + 1) % bottoms.length)
  const prevBottom = () => setBottomIndex((bottomIndex - 1 + bottoms.length) % bottoms.length)

  const saveLook = async () => {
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
  }, [topIndex, bottomIndex])

  const loadItems = async () => {
    try {
      const response = await fetch(`${API_URL}/getAll`, {
        headers: { Authorization: `Bearer ${session.access_token}` }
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
    if (!topLocked) setTopIndex(Math.floor(Math.random() * tops.length))
    if (!bottomLocked) setBottomIndex(Math.floor(Math.random() * bottoms.length))
  }

  return (
    <div className="shuffle-page">
      <header className="shuffle-header">
        <Link to="/" className="back-link">← my closet</Link>
        <Link to="/looks" className="back-link">my looks ♡</Link>
        <h1 className="shuffle-title">Shuffle ✦</h1>
        {!loadingItems && !loadError && (
          <p className="count-badge">{tops.length} tops and {bottoms.length} bottoms</p>
        )}
      </header>

      {loadingItems && <p className="empty-msg">loading your closet...</p>}

      {loadError && (
        <div className="empty-msg">
          <p>{loadError}</p>
          <button className="lock-btn" onClick={loadItems}>try again</button>
        </div>
      )}

      {!loadingItems && !loadError && (
        <>
          <div className="stage">
            <div className={topLocked ? "piece locked" : "piece"}>
              <span className="piece-label">TOP</span>
              <div className="carousel-wrap">
                {tops.length > 0 && (
                  <button className="arrow-btn" onClick={prevTop} disabled={topLocked} aria-label="previous top">
                    <Chevron direction="left" />
                  </button>
                )}
                <Carousel items={tops} index={topIndex} />
                {tops.length > 0 && (
                  <button className="arrow-btn" onClick={nextTop} disabled={topLocked} aria-label="next top">
                    <Chevron direction="right" />
                  </button>
                )}
              </div>
              {currentTop && <p className="piece-name">{currentTop.name}</p>}
              <button className="lock-btn" onClick={() => setTopLocked(!topLocked)}>
                {topLocked ? "🔒 kept" : "🔓 keep this"}
              </button>
              {tops.length === 0 && (
                <p className="empty-msg">add a top in <Link to="/">your closet</Link> first</p>
              )}
            </div>

            <div className={bottomLocked ? "piece locked" : "piece"}>
              <span className="piece-label">BOTTOM</span>
              <div className="carousel-wrap">
                {bottoms.length > 0 && (
                  <button className="arrow-btn" onClick={prevBottom} disabled={bottomLocked} aria-label="previous bottom">
                    <Chevron direction="left" />
                  </button>
                )}
                <Carousel items={bottoms} index={bottomIndex} />
                {bottoms.length > 0 && (
                  <button className="arrow-btn" onClick={nextBottom} disabled={bottomLocked} aria-label="next bottom">
                    <Chevron direction="right" />
                  </button>
                )}
              </div>
              {currentBottom && <p className="piece-name">{currentBottom.name}</p>}
              <button className="lock-btn" onClick={() => setBottomLocked(!bottomLocked)}>
                {bottomLocked ? "🔒 kept" : "🔓 keep this"}
              </button>
              {bottoms.length === 0 && (
                <p className="empty-msg">add a bottom in <Link to="/">your closet</Link> first</p>
              )}
            </div>
          </div>

          <div className="actions">
            {tops.length > 0 && bottoms.length > 0 && (
              <button className="surprise-btn" onClick={surprise} disabled={topLocked && bottomLocked}>
                Surprise me ✦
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
                  className="save-input"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  disabled={saving || saved}
                >
                  <option value="">occasion (optional)</option>
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
                <button className="save-btn" onClick={saveLook} disabled={saving || saved}>
                  {saved ? "Saved ♡" : "Save this look ♡"}
                </button>
              </div>
            )}
            {message && <p className="save-message">{message}</p>}
            <p className="hint">tap "keep this" on a piece to hold it while you shuffle</p>
          </div>
        </>
      )}
    </div>
  )
}

export default Shuffle