import { useState, useRef, useEffect } from "react"
import { Link } from "react-router-dom"
import "./StylistChat.css"
import { API_URL } from "./api"

// examples the user can click, so the chat is never empty
const IDEAS = [
  "I have a date tonight and it is raining",
  "Something comfy for a work day",
  "A cute look for a birthday party",
]

const StylistChat = ({ session }) => {
  const [open, setOpen] = useState(false)
  // every bubble: { id, role: "user" | "stylist" | "error", text, ... }
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  // one entry per look, key is "messageId-index": { status: "saving" | "saved" | "error", message }
  const [saveState, setSaveState] = useState({})
  const nextId = useRef(1)
  const listRef = useRef(null)

  // keep the chat scrolled: answers start at their top, everything else goes to the bottom
  useEffect(() => {
    const list = listRef.current
    if (!open || !list || messages.length === 0) return
    const last = messages[messages.length - 1]
    const element = document.getElementById(`chat-msg-${last.id}`)
    if (last.role === "stylist" && element) {
      list.scrollTo({ top: element.offsetTop - 8, behavior: "smooth" })
    } else {
      list.scrollTo({ top: list.scrollHeight, behavior: "smooth" })
    }
  }, [messages, loading, open])

  if (!session) return null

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
        setSaveState((prev) => ({ ...prev, [key]: { status: "error", message: problem } }))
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

  const handleReset = () => {
    setMessages([])
    setSaveState({})
    setInput("")
    setLoading(false)
    nextId.current = 1
  }

  return (
    <>
      {open && (
        <section className="sc-panel" aria-label="Stylist chat">
          <header className="sc-head">
            <span className="sc-head-title">
              <span className="sc-head-sparkle" aria-hidden="true">✦</span> Your Stylist
            </span>
            <div className="sc-head-actions">
              {messages.length > 0 && (
                <button
                  type="button"
                  className="sc-reset"
                  onClick={handleReset}
                  aria-label="Start a new chat"
                  title="New chat"
                >
                  New chat
                </button>
              )}
              <button
                type="button"
                className="sc-close"
                onClick={() => setOpen(false)}
                aria-label="Close the stylist chat"
              >
                ✕
              </button>
            </div>
          </header>

          <div className="sc-list" ref={listRef}>
            {messages.length === 0 && !loading && (
              <div className="sc-empty">
                <p className="sc-empty-script">“What should I wear?”</p>
                <p>Tell me what you are up to, or try one of these:</p>
                <div className="sc-chips">
                  {IDEAS.map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      className="sc-chip"
                      onClick={() => sendMessage(idea)}
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => {
              if (message.role === "user") {
                return (
                  <div className="sc-msg sc-msg-user" key={message.id} id={`chat-msg-${message.id}`}>
                    <p className="sc-bubble sc-bubble-user">{message.text}</p>
                  </div>
                )
              }

              if (message.role === "error") {
                const needsMorePieces = message.text.includes("at least one top and one bottom")
                return (
                  <div className="sc-msg sc-msg-stylist" key={message.id} id={`chat-msg-${message.id}`}>
                    <div className="sc-bubble sc-bubble-stylist">
                      <p className="sc-error">{message.text}</p>
                      {needsMorePieces && (
                        <p>
                          Add pieces in <Link to="/closet" onClick={() => setOpen(false)}>your closet</Link> and come back.
                        </p>
                      )}
                    </div>
                  </div>
                )
              }

              return (
                <div className="sc-msg sc-msg-stylist" key={message.id} id={`chat-msg-${message.id}`}>
                  <p className="sc-bubble sc-bubble-stylist">{message.text}</p>

                  <span className={message.engine === "ai" ? "sc-engine" : "sc-engine is-basic"}>
                    {message.engine === "ai" ? "✦ Styled by AI" : "Basic stylist"}
                  </span>
                  {message.notice && <p className="sc-notice">{message.notice}</p>}

                  {message.looks.map((look, index) => {
                    const state = saveState[`${message.id}-${index}`]
                    const names = [look.top.name, look.bottom.name, look.shoes && look.shoes.name]
                      .filter(Boolean)
                      .join(" + ")
                    return (
                      <article className="sc-look" key={index}>
                        <header className="sc-look-head">
                          <h3 className="sc-look-title">{look.title}</h3>
                          <span className="sc-look-badge">{message.occasion}</span>
                        </header>

                        <div className={look.shoes ? "sc-pair has-shoes" : "sc-pair"}>
                          <div className="sc-slot">
                            <img src={look.top.url} alt={look.top.name} />
                          </div>
                          <div className="sc-slot">
                            <img src={look.bottom.url} alt={look.bottom.name} />
                          </div>
                          {look.shoes && (
                            <div className="sc-slot">
                              <img src={look.shoes.url} alt={look.shoes.name} />
                            </div>
                          )}
                        </div>

                        <p className="sc-names">{names}</p>
                        <p className="sc-reason">{look.reason}</p>

                        <button
                          type="button"
                          className="sc-save"
                          onClick={() => handleSave(message.id, index, look, message.occasion)}
                          disabled={state && (state.status === "saving" || state.status === "saved")}
                        >
                          {!state && "Save this look ♡"}
                          {state && state.status === "saving" && "Saving..."}
                          {state && state.status === "saved" && "Saved ♡"}
                          {state && state.status === "error" && "Try saving again"}
                        </button>
                        {state && state.message && (
                          <p className={state.status === "error" ? "sc-note sc-note-error" : "sc-note"}>
                            {state.message}
                          </p>
                        )}
                      </article>
                    )
                  })}
                </div>
              )
            })}

            {loading && (
              <div className="sc-msg sc-msg-stylist">
                <p className="sc-bubble sc-bubble-stylist sc-typing">Styling...</p>
              </div>
            )}
          </div>

          <form className="sc-form" onSubmit={handleSubmit}>
            <input
              className="sc-input"
              type="text"
              maxLength={300}
              placeholder="Tell me what you are up to..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="sc-send" type="submit" disabled={loading || input.trim() === ""}>
              ➤
            </button>
          </form>
        </section>
      )}

      {/* Cher cutout launcher + speech bubble */}
      <div className="sc-launcher">
        {!open && (
          <button
            type="button"
            className="sc-speech-bubble"
            onClick={() => setOpen(true)}
            aria-label="Open the stylist chat"
          >
            Having a hard time styling? Let&apos;s chat!
          </button>
        )}

        <button
          type="button"
          className={`sc-fab ${open ? "is-open" : ""}`}
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close the stylist chat" : "Open the stylist chat"}
        >
          {open ? (
            <span className="sc-fab-close">✕</span>
          ) : (
            <img
              src="/cher-cutout.png"
              alt="Cher stylist"
              className="sc-cher-img"
            />
          )}
        </button>
      </div>
    </>
  )
}

export default StylistChat