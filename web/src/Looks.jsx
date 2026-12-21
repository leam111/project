import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import "./Looks.css"
import { API_URL } from "./api"
import { OCCASIONS } from "./occasions"
import ConfirmModal from "./ConfirmModal"

const pieceNames = (look) =>
  [look.top.name, look.bottom.name, look.shoes ? look.shoes.name : null]
    .filter(Boolean)
    .join(" + ")

const Looks = ({ session }) => {
  const [looks, setLooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [lookToDelete, setLookToDelete] = useState(null)
  const [lookToEdit, setLookToEdit] = useState(null)
  const [editName, setEditName] = useState("")
  const [editOccasion, setEditOccasion] = useState("")
  const [editError, setEditError] = useState("")
  const [occasionFilter, setOccasionFilter] = useState("all")
  const [loadError, setLoadError] = useState("")
  const [actionError, setActionError] = useState("")

  const loadLooks = async () => {
    try {
      const response = await fetch(`${API_URL}/outfits`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })
      if (!response.ok) {
        setLoadError("could not load your looks, please try again")
        return
      }
      const data = await response.json()
      setLooks(data)
      setLoadError("")
    } catch (error) {
      setLoadError("could not reach the server, please try again")
    } finally {
      setLoading(false)
    }
  }

  const confirmDelete = async () => {
    const id = lookToDelete.id
    setLookToDelete(null)
    setActionError("")
    try {
      const response = await fetch(`${API_URL}/outfits/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })
      if (!response.ok) {
        setActionError("could not remove this look, please try again")
        return
      }
      setLooks(looks.filter((look) => look.id !== id))
    } catch (error) {
      setActionError("could not reach the server, please try again")
    }
  }

  const openEdit = (look) => {
    setLookToEdit(look)
    setEditName(look.name || "")
    setEditOccasion(look.occasion || "")
    setEditError("")
  }

  const saveEdit = async () => {
    const id = lookToEdit.id
    try {
      const response = await fetch(`${API_URL}/outfits/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          name: editName,
          occasion: editOccasion,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        setEditError(data.detail)
        return
      }
      setLooks(
        looks.map((look) =>
          look.id === id ? { ...look, name: data.name, occasion: data.occasion } : look
        )
      )
      setLookToEdit(null)
    } catch (error) {
      setEditError("could not reach the server, please try again")
    }
  }

  useEffect(() => {
    if (session) loadLooks()
  }, [session])

  const visibleLooks = looks.filter(
    (look) => occasionFilter === "all" || look.occasion === occasionFilter
  )

  return (
    <div className="looks-shell">
      <div className="looks-plaid-bg" aria-hidden="true" />

      <div className="looks-container">
        {/* Header */}
        <header className="looks-header">
          <div className="looks-title-block">
            <span className="looks-eyebrow">
              <span className="looks-sparkle" aria-hidden="true">✦</span>
              LOOKBOOK · ARCHIVE
            </span>
            <h1 className="looks-heading">My Looks</h1>
            {!loading && !loadError && (
              <div className="looks-stats">
                <span><strong>{looks.length}</strong> saved outfits</span>
                {occasionFilter !== "all" && (
                  <>
                    <span className="dot" aria-hidden="true">·</span>
                    <span>showing <strong>{visibleLooks.length}</strong> for {occasionFilter}</span>
                  </>
                )}
              </div>
            )}
          </div>

      
        </header>

        {/* Loading / Error / Empty */}
        {loading && (
          <div className="looks-empty">
            <p>Curating your saved looks...</p>
          </div>
        )}

        {loadError && (
          <div className="looks-empty">
            <p className="looks-error">{loadError}</p>
            <button className="look-btn" onClick={loadLooks}>Try again</button>
          </div>
        )}

        {!loading && !loadError && looks.length === 0 && (
          <div className="looks-empty">
            <p className="looks-empty-script">“Nothing saved yet — as if!”</p>
            <p className="looks-empty-sub">
              Head to <Link to="/shuffle">Shuffle</Link> to pair your pieces and save your first look.
            </p>
          </div>
        )}

        {actionError && (
          <p className="looks-action-error" role="alert">{actionError}</p>
        )}

        {/* Filter Bar */}
        {looks.length > 0 && (
          <div className="looks-filter-bar">
            <div className="looks-filter-left">
              <span className="filter-label">Occasion</span>
              <div className="filter-pills">
                {["all", ...OCCASIONS].map((occasion) => (
                  <button
                    key={occasion}
                    className={
                      occasionFilter === occasion ? "filter-pill is-active" : "filter-pill"
                    }
                    onClick={() => setOccasionFilter(occasion)}
                  >
                    {occasion === "all" ? "All" : occasion}
                  </button>
                ))}
              </div>
            </div>
            <span className="filter-count">
              {visibleLooks.length} / {looks.length}
            </span>
          </div>
        )}

        {looks.length > 0 && visibleLooks.length === 0 && (
          <div className="looks-empty">
            <p>No looks saved for <strong>{occasionFilter}</strong> yet.</p>
          </div>
        )}

        {/* Looks Grid */}
        <div className="looks-grid">
          {visibleLooks.map((look) => (
            <article key={look.id} className="look-card">
              <div className="look-stage">
                {look.occasion && <span className="look-tag">{look.occasion}</span>}
                <div className={look.shoes ? "look-pair has-shoes" : "look-pair"}>                  <div className="look-slot">
                    <img src={look.top.url} alt={look.top.name} loading="lazy" />
                  </div>
                  <div className="look-slot">
                    <img src={look.bottom.url} alt={look.bottom.name} loading="lazy" />
                  </div>
                  {look.shoes && (
                    <div className="look-slot look-slot-shoes">
                      <img src={look.shoes.url} alt={look.shoes.name} loading="lazy" />
                    </div>
                  )}
                </div>
              </div>

              <div className="look-info">
                <h2 className="look-title" title={look.name || ""}>
                  {look.name || pieceNames(look)}
                </h2>
                {look.name && (
                  <p className="look-names">
                    {pieceNames(look)}
                  </p>
                )}
              </div>

              <div className="look-actions">
                <button className="look-btn" onClick={() => openEdit(look)}>
                  Edit
                </button>
                <button
                  className="look-btn look-btn-danger"
                  onClick={() => setLookToDelete(look)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Modals */}
        {lookToDelete && (
          <ConfirmModal
            title="Remove this look?"
            text={`${pieceNames(lookToDelete)} will leave your saved looks. Your clothes stay safe in your closet.`}
            confirmLabel="yes, remove"
            cancelLabel="keep it ♡"
            onConfirm={confirmDelete}
            onCancel={() => setLookToDelete(null)}
          >
            <div className="modal-pieces">
              <img src={lookToDelete.top.url} alt={lookToDelete.top.name} />
              <img src={lookToDelete.bottom.url} alt={lookToDelete.bottom.name} />
              {lookToDelete.shoes && (
                <img src={lookToDelete.shoes.url} alt={lookToDelete.shoes.name} />
              )}
            </div>
          </ConfirmModal>
        )}

        {lookToEdit && (
          <ConfirmModal
            variant="primary"
            title="Edit this look"
            text="Change the name or the occasion. The pieces stay the same."
            confirmLabel="save"
            cancelLabel="cancel"
            onConfirm={saveEdit}
            onCancel={() => setLookToEdit(null)}
            body={
              <>
                <input
                  className="confirm-input"
                  type="text"
                  maxLength={50}
                  placeholder="name (optional)"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <select
                  className="confirm-input"
                  value={editOccasion}
                  onChange={(e) => setEditOccasion(e.target.value)}
                >
                  <option value="">occasion (optional)</option>
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
                {editError && <p className="confirm-error">{editError}</p>}
              </>
            }
          >
            <div className="modal-pieces">
              <img src={lookToEdit.top.url} alt={lookToEdit.top.name} />
              <img src={lookToEdit.bottom.url} alt={lookToEdit.bottom.name} />
              {lookToEdit.shoes && (
                <img src={lookToEdit.shoes.url} alt={lookToEdit.shoes.name} />
              )}
            </div>
          </ConfirmModal>
        )}
      </div>
    </div>
  )
}

export default Looks