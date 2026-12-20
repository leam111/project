import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import "./Looks.css"
import { API_URL } from "./api"
import { OCCASIONS } from "./occasions"
import ConfirmModal from "./ConfirmModal"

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
    <div className="looks-page">
      <Link to="/shuffle" className="looks-back">← back to shuffle</Link>
      <h1 className="looks-title">My looks ♡</h1>

      {loading && <p>loading your looks...</p>}

      {loadError && (
        <div className="looks-empty">
          <p>{loadError}</p>
          <button className="look-edit" onClick={loadLooks}>try again</button>
        </div>
      )}

      {!loading && !loadError && looks.length === 0 && (
        <p className="looks-empty">no saved looks yet, go shuffle and save one!</p>
      )}

      {actionError && <p className="confirm-error">{actionError}</p>}

      {looks.length > 0 && (
        <div className="filter-bar">
          <p className="filter-label">Filter by occasion</p>
          <div className="filter-pills">
            {["all", ...OCCASIONS].map((occasion) => (
              <button
                key={occasion}
                className={occasionFilter === occasion ? "filter-pill active" : "filter-pill"}
                onClick={() => setOccasionFilter(occasion)}
              >
                {occasion}
              </button>
            ))}
          </div>
          <p className="filter-count">
            Showing {visibleLooks.length} of {looks.length} looks
          </p>
        </div>
      )}

      {looks.length > 0 && visibleLooks.length === 0 && (
        <p>no looks for this occasion yet</p>
      )}

      <div className="looks-grid">
        {visibleLooks.map((look) => (
          <div key={look.id} className="look-card">
            <img src={look.top.url} alt={look.top.name} />
            <img src={look.bottom.url} alt={look.bottom.name} />
            <p className="look-title" title={look.name || ""}>
              {look.name || `${look.top.name} + ${look.bottom.name}`}
            </p>
            {look.occasion && <span className="look-tag">{look.occasion}</span>}
            {look.name && (
              <p className="look-names">{look.top.name} + {look.bottom.name}</p>
            )}
            <div className="look-actions">
              <button className="look-edit" onClick={() => openEdit(look)}>
                edit
              </button>
              <button className="look-delete" onClick={() => setLookToDelete(look)}>
                delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {lookToDelete && (
        <ConfirmModal
          title="Remove this look?"
          text={`${lookToDelete.top.name} + ${lookToDelete.bottom.name} will leave your saved looks. Your clothes stay safe in your closet.`}
          confirmLabel="yes, remove"
          cancelLabel="keep it ♡"
          onConfirm={confirmDelete}
          onCancel={() => setLookToDelete(null)}
        >
          <div className="modal-pieces">
            <img src={lookToDelete.top.url} alt={lookToDelete.top.name} />
            <img src={lookToDelete.bottom.url} alt={lookToDelete.bottom.name} />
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
          </div>
        </ConfirmModal>
      )}
    </div>
  )
}

export default Looks