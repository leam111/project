import { useState } from "react"
import { Link } from "react-router-dom"
import "./Stylist.css"
import { API_URL } from "./api"

// same list as OCCASIONS in main.py
const OCCASION_CHOICES = ["casual", "work", "party", "date night", "travel", "formal", "business casual"]

const Stylist = ({ session }) => {
  const [occasion, setOccasion] = useState("casual")
  const [note, setNote] = useState("")
  const [looks, setLooks] = useState([])
  const [shownOccasion, setShownOccasion] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [asked, setAsked] = useState(false)
  // one entry per look: { status: "saving" | "saved" | "error", message }
  const [saveState, setSaveState] = useState({})

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError("")
    setSaveState({})

    try {
      const response = await fetch(`${API_URL}/suggest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ occasion, note }),
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.detail || "something went wrong, please try again")
        setLooks([])
        return
      }
      setLooks(data.looks)
      setShownOccasion(occasion)
      setAsked(true)
    } catch (err) {
      setError("could not reach the server, please try again")
      setLooks([])
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (index) => {
    const look = looks[index]
    setSaveState((prev) => ({ ...prev, [index]: { status: "saving" } }))

    try {
      const response = await fetch(`${API_URL}/outfits`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          top_id: look.top.id,
          bottom_id: look.bottom.id,
          shoes_id: look.shoes ? look.shoes.id : null,
          name: look.title,
          occasion: shownOccasion,
        }),
      })

      if (response.status === 409) {
        setSaveState((prev) => ({
          ...prev,
          [index]: { status: "saved", message: "already in your looks ♡" },
        }))
        return
      }
      const data = await response.json()
      if (!response.ok) {
        setSaveState((prev) => ({
          ...prev,
          [index]: { status: "error", message: data.detail || "could not save, please try again" },
        }))
        return
      }
      setSaveState((prev) => ({ ...prev, [index]: { status: "saved", message: "saved to your looks ♡" } }))
    } catch (err) {
      setSaveState((prev) => ({
        ...prev,
        [index]: { status: "error", message: "could not reach the server, please try again" },
      }))
    }
  }

  const needsMorePieces = error.includes("at least one top and one bottom")

  return (
    <div className="st-shell">
      <div className="st-plaid-bg" aria-hidden="true" />

      <div className="st-container">
        <header className="st-header">
          <span className="st-eyebrow">
            <span className="st-sparkle" aria-hidden="true">✦</span>
            YOUR PERSONAL STYLIST
          </span>
          <h1 className="st-heading">Stylist</h1>
          <p className="st-sub">
            Tell me the occasion and I will build looks from your own closet.
          </p>
        </header>

        <form className="st-card st-form" onSubmit={handleSubmit}>
          <label className="st-field">
            <span className="st-label">Occasion</span>
            <select
              className="st-input"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
            >
              {OCCASION_CHOICES.map((choice) => (
                <option key={choice} value={choice}>{choice}</option>
              ))}
            </select>
          </label>

          <label className="st-field st-field-grow">
            <span className="st-label">Anything I should know? (optional)</span>
            <input
              className="st-input"
              type="text"
              maxLength={200}
              placeholder="e.g. it's raining, I want to be comfortable"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>

          <button className="st-btn" type="submit" disabled={loading}>
            {loading ? "Styling..." : asked ? "Style me again ✦" : "Style me ✦"}
          </button>
        </form>

        {error && (
          <div className="st-empty">
            <p className="st-error">{error}</p>
            {needsMorePieces && (
              <p>
                Add pieces in <Link to="/closet">your closet</Link> and come back.
              </p>
            )}
          </div>
        )}

        {looks.length > 0 && (
          <section className="st-results" aria-label="Suggested looks">
            {looks.map((look, index) => {
              const state = saveState[index]
              const names = [look.top.name, look.bottom.name, look.shoes && look.shoes.name]
                .filter(Boolean)
                .join(" + ")
              return (
                <article className="st-look" key={index}>
                  <header className="st-look-head">
                    <h2 className="st-look-title">{look.title}</h2>
                    <span className="st-look-badge">{shownOccasion}</span>
                  </header>

                  <div className={look.shoes ? "st-pair has-shoes" : "st-pair"}>
                    <div className="st-slot">
                      <img src={look.top.url} alt={look.top.name} />
                    </div>
                    <div className="st-slot">
                      <img src={look.bottom.url} alt={look.bottom.name} />
                    </div>
                    {look.shoes && (
                      <div className="st-slot st-slot-shoes">
                        <img src={look.shoes.url} alt={look.shoes.name} />
                      </div>
                    )}
                  </div>

                  <p className="st-names">{names}</p>
                  <p className="st-reason">{look.reason}</p>

                  <button
                    type="button"
                    className="st-save"
                    onClick={() => handleSave(index)}
                    disabled={state && (state.status === "saving" || state.status === "saved")}
                  >
                    {!state && "Save this look ♡"}
                    {state && state.status === "saving" && "Saving..."}
                    {state && state.status === "saved" && "Saved ♡"}
                    {state && state.status === "error" && "Try saving again"}
                  </button>
                  {state && state.message && (
                    <p className={state.status === "error" ? "st-note st-note-error" : "st-note"}>
                      {state.message}
                    </p>
                  )}
                </article>
              )
            })}
          </section>
        )}

        {!asked && !error && !loading && (
          <div className="st-empty">
            <p className="st-empty-script">“What should I wear?”</p>
            <p>Pick an occasion above and press Style me.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Stylist