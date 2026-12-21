import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import "./Overview.css"
import { API_URL } from "./api"
import { COLORS, MULTICOLOR_GRADIENT } from "./colors"
import { CATEGORIES, CATEGORY_PLURALS } from "./categories"

const FAMILY_COLORS = {
  black: "#1d1d1d",
  white: "#f2f0f0",
  grey: "#9aa0a6",
  beige: "#d9c3a0",
  brown: "#7b4f2c",
  red: "#d32f2f",
  pink: "#f48fb1",
  orange: "#fb8c00",
  yellow: "#fdd835",
  green: "#43a047",
  teal: "#26c6c6",
  blue: "#1e88e5",
  purple: "#8e5bd9",
  none: "#d8d2d6",
}

const colorOf = (key) => {
  if (key === "multicolor") return MULTICOLOR_GRADIENT
  return FAMILY_COLORS[key]
}

const Overview = ({ session }) => {
  const [items, setItems] = useState([])
  const [looks, setLooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")

  const loadAll = async () => {
    setLoading(true)
    try {
      const headers = { Authorization: `Bearer ${session.access_token}` }
      const [itemsResponse, looksResponse] = await Promise.all([
        fetch(`${API_URL}/getAll`, { headers }),
        fetch(`${API_URL}/outfits`, { headers }),
      ])
      if (!itemsResponse.ok || !looksResponse.ok) {
        setLoadError("could not load your overview, please try again")
        return
      }
      setItems(await itemsResponse.json())
      setLooks(await looksResponse.json())
      setLoadError("")
    } catch (error) {
      setLoadError("could not reach the server, please try again")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session) loadAll()
  }, [session])

  const countByCategory = CATEGORIES.map((category) => ({
    category,
    count: items.filter((item) => item.category === category).length,
  }))

  const colorCounts = {}
  items.forEach((item) => {
    const key = item.color || "none"
    colorCounts[key] = (colorCounts[key] || 0) + 1
  })
  const colorBars = [...COLORS, "none"]
    .map((key) => ({ key, count: colorCounts[key] || 0 }))
    .filter((entry) => entry.count > 0)

  const latest = [...items].sort((a, b) => b.id - a.id).slice(0, 6)

  const usedIds = new Set()
  looks.forEach((look) => {
    usedIds.add(look.top.id)
    usedIds.add(look.bottom.id)
    if (look.shoes) usedIds.add(look.shoes.id)
  })
  const unused = items.filter((item) => !usedIds.has(item.id))
  const unusedShown = unused.slice(0, 8)

  return (
    <div className="overview-shell">
      <div className="overview-plaid-bg" aria-hidden="true" />

      <div className="overview-container">
        <header className="overview-header">
          <span className="overview-eyebrow">
            <span className="overview-sparkle" aria-hidden="true">✦</span>
            CLOSET · AT A GLANCE
          </span>
          <h1 className="overview-heading">Overview</h1>
        </header>

        {loading && (
          <div className="overview-empty">
            <p>Counting your wardrobe...</p>
          </div>
        )}

        {loadError && (
          <div className="overview-empty">
            <p className="overview-error">{loadError}</p>
            <button className="ov-btn" onClick={loadAll}>Try again</button>
          </div>
        )}

        {!loading && !loadError && items.length === 0 && (
          <div className="overview-empty">
            <p className="overview-empty-script">“Nothing to count yet.”</p>
            <p>
              Add your first pieces in <Link to="/closet">your closet</Link> and come back.            </p>
          </div>
        )}

        {!loading && !loadError && items.length > 0 && (
          <>
            <section className="ov-stats" aria-label="Totals">
              <div className="ov-tile">
                <span className="ov-number">{items.length}</span>
                <span className="ov-label">Pieces</span>
              </div>
              {countByCategory.map(({ category, count }) => (
                <div className="ov-tile" key={category}>
                  <span className="ov-number">{count}</span>
                  <span className="ov-label">{CATEGORY_PLURALS[category]}</span>
                </div>
              ))}
              <div className="ov-tile">
                <span className="ov-number">{looks.length}</span>
                <span className="ov-label">Saved looks</span>
              </div>
            </section>

            <section className="ov-card" aria-label="Colors">
              <h2 className="ov-title">Your colors</h2>
              <div className="ov-bar" role="img" aria-label="Pieces by color family">
                {colorBars.map(({ key, count }) => (
                  <span
                    key={key}
                    className="ov-bar-segment"
                    style={{ flexGrow: count, background: colorOf(key) }}
                    title={`${key === "none" ? "no color" : key}: ${count}`}
                  />
                ))}
              </div>
              <ul className="ov-legend">
                {colorBars.map(({ key, count }) => (
                  <li key={key}>
                    <span className="ov-dot" style={{ background: colorOf(key) }} aria-hidden="true" />
                    {key === "none" ? "no color" : key}
                    <strong>{count}</strong>
                  </li>
                ))}
              </ul>
            </section>

            <section className="ov-card" aria-label="Latest pieces">
              <h2 className="ov-title">Latest pieces</h2>
              <div className="ov-grid">
                {latest.map((item) => (
                  <div className="ov-piece" key={item.id}>
                    <img src={item.url} alt={item.name} loading="lazy" />
                    <span className="ov-piece-name">{item.name}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="ov-card" aria-label="Pieces not in a look">
              <h2 className="ov-title">Not in any look yet</h2>
              {looks.length === 0 ? (
                <p className="ov-note">
                  Save a look in <Link to="/shuffle">Shuffle</Link> and we will show
                  which pieces you have never used.
                </p>
              ) : unused.length === 0 ? (
                <p className="ov-note">Every piece you own is part of a saved look ♡</p>
              ) : (
                <>
                  <p className="ov-note">
                    {unused.length} of {items.length} pieces are waiting for an outfit.
                  </p>
                  <div className="ov-grid">
                    {unusedShown.map((item) => (
                      <div className="ov-piece" key={item.id}>
                        <img src={item.url} alt={item.name} loading="lazy" />
                        <span className="ov-piece-name">{item.name}</span>
                      </div>
                    ))}
                  </div>
                  {unused.length > unusedShown.length && (
                    <p className="ov-note">+ {unused.length - unusedShown.length} more</p>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  )
}

export default Overview