import { useState, useRef, useEffect } from "react"
import { Link } from "react-router-dom"
import "./Stylist.css"
import { API_URL } from "./api"

// examples the user can click, so the page is never empty
const IDEAS = [
  "I have a date tonight and it is raining",
  "Something comfy for a work day",
  "A cute look for a birthday party",
]

const Stylist = ({ session }) => {
  // every bubble: { id, role: "user" | "stylist" | "error", text, ... }
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  // one entry per look, key is "messageId-index": { status: "saving" | "saved" | "error", message }
  const [saveState, setSaveState] = useState({})
  const nextId = useRef(1)

  // after a new message, scroll so the last question is at the top
  useEffect(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user")
    if (!lastUser) return
    const element = document.getElementById(`msg-${lastUser.id}`)
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [messages])

  const addMessage = (message) => {
    const id = nextId.current
    nextId.current += 1
    setMessages((prev) => [...prev, { ...message, id }])
  }

  const sendMessage = async (text) => {
    const message = text.trim()
    if (message === "" || loading) return

    addMessage({ role: "user", text: message })
    setInput("")
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ message }),
      })
      const data = await response.json()
      if (!response.ok) {
        const problem = typeof data.detail === "string" ? data.detail : "something went wrong, please try again"
        addMessage({ role: "error", text: problem })
        return
      }
      addMessage({
        role: "stylist",
        text: data.intro,
        looks: data.looks,
        engine: data.engine,
        notice: data.notice,
        occasion: data.occasion,
      })
    } catch (err) {
      addMessage({ role: "error", text: "could not reach the server, please try again" })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    sendMessage(input)
  }

  const handleSave = async (messageId, index, look, occasion) => {
    const key = `${messageId}-${index}`
    setSaveState((prev) => ({ ...prev, [key]: { status: "saving" } }))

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
          occasion: occasion,
        }),
      })

      if (response.status === 409) {
        setSaveState((prev) => ({
          ...prev,
          [key]: { status: "saved", message: "already in your looks ♡" },
        }))
        return
      }
      const data = await response.json()
      if (!response.ok) {
        const problem = typeof data.detail === "string" ? data.detail : "could not save, please try again"
        setSaveState((prev) => ({
          ...prev,
          [key]: { status: "error", message: problem },
        }))
        return
      }
      setSaveState((prev) => ({ ...prev, [key]: { status: "saved", message: "saved to your looks ♡" } }))
    } catch (err) {
      setSaveState((prev) => ({
        ...prev,
        [key]: { status: "error", message: "could not reach the server, please try again" },
      }))
    }
  }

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
            Tell me what you are up to and I will build looks from your own closet.
          </p>
        </header>

        {messages.length === 0 && !loading && (
          <div className="st-empty">
            <p className="st-empty-script">“What should I wear?”</p>
            <p>Write a message below, or try one of these:</p>
            <div className="st-chips">
              {IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  className="st-chip"
                  onClick={() => sendMessage(idea)}
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="st-chat">
          {messages.map((message) => {
            if (message.role === "user") {
              return (
                <div className="st-msg st-msg-user" key={message.id} id={`msg-${message.id}`}>
                  <p className="st-bubble st-bubble-user">{message.text}</p>
                </div>
              )
            }

            if (message.role === "error") {
              const needsMorePieces = message.text.includes("at least one top and one bottom")
              return (
                <div className="st-msg st-msg-stylist" key={message.id}>
                  <div className="st-bubble st-bubble-stylist">
                    <p className="st-error">{message.text}</p>
                    {needsMorePieces && (
                      <p>
                        Add pieces in <Link to="/closet">your closet</Link> and come back.
                      </p>
                    )}
                  </div>
                </div>
              )
            }

            return (
              <div className="st-msg st-msg-stylist" key={message.id}>
                <p className="st-bubble st-bubble-stylist">{message.text}</p>

                <div className="st-engine">
                  <span className={message.engine === "ai" ? "st-engine-label" : "st-engine-label is-basic"}>
                    {message.engine === "ai" ? "✦ Styled by AI" : "Basic stylist"}
                  </span>
                  {message.notice && <p className="st-engine-notice">{message.notice}</p>}
                </div>

                <section className="st-results" aria-label="Suggested looks">
                  {message.looks.map((look, index) => {
                    const state = saveState[`${message.id}-${index}`]
                    const names = [look.top.name, look.bottom.name, look.shoes && look.shoes.name]
                      .filter(Boolean)
                      .join(" + ")
                    return (
                      <article className="st-look" key={index}>
                        <header className="st-look-head">
                          <h2 className="st-look-title">{look.title}</h2>
                          <span className="st-look-badge">{message.occasion}</span>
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
                          onClick={() => handleSave(message.id, index, look, message.occasion)}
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
              </div>
            )
          })}

          {loading && (
            <div className="st-msg st-msg-stylist">
              <p className="st-bubble st-bubble-stylist st-typing">Styling...</p>
            </div>
          )}
        </div>

        <form className="st-card st-chat-form" onSubmit={handleSubmit}>
          <input
            className="st-input"
            type="text"
            maxLength={300}
            placeholder="Tell me what you are up to..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="st-btn" type="submit" disabled={loading || input.trim() === ""}>
            {loading ? "Styling..." : "Send ✦"}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Stylist