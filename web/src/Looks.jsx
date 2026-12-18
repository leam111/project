import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import "./Looks.css"
import { API_URL } from "./api"

const Looks = ({ session }) => {
  const [looks, setLooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [lookToDelete, setLookToDelete] = useState(null)

  const loadLooks = async () => {
    try {
const response = await fetch(`${API_URL}/outfits`, {
          headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })
      if (!response.ok) {
        return
      }
      const data = await response.json()
      setLooks(data)
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }

  const confirmDelete = async () => {
    const id = lookToDelete.id
    setLookToDelete(null)
    try {
const response = await fetch(`${API_URL}/outfits/${id}`, {
          method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })
      if (!response.ok) {
        return
      }
      setLooks(looks.filter((look) => look.id !== id))
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    if (session) loadLooks()
  }, [session])

  return (
    <div className="looks-page">
      <Link to="/shuffle" className="looks-back">← back to shuffle</Link>
      <h1 className="looks-title">My looks ♡</h1>

      {loading && <p>loading...</p>}

      {!loading && looks.length === 0 && (
        <p className="looks-empty">no saved looks yet, go shuffle and save one!</p>
      )}

      <div className="looks-grid">
        {looks.map((look) => (
          <div key={look.id} className="look-card">
            <img src={look.top.url} alt={look.top.name} />
            <img src={look.bottom.url} alt={look.bottom.name} />
            <p className="look-names">{look.top.name} + {look.bottom.name}</p>
            <button className="look-delete" onClick={() => setLookToDelete(look)}>
              delete
            </button>
          </div>
        ))}
      </div>

      {lookToDelete && (
        <div className="modal-backdrop" onClick={() => setLookToDelete(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-pieces">
              <img src={lookToDelete.top.url} alt={lookToDelete.top.name} />
              <img src={lookToDelete.bottom.url} alt={lookToDelete.bottom.name} />
            </div>
            <h2 className="modal-title">Remove this look?</h2>
            <p className="modal-text">
              {lookToDelete.top.name} + {lookToDelete.bottom.name} will leave your
              saved looks. Your clothes stay safe in your closet.
            </p>
            <div className="modal-actions">
              <button className="modal-keep" onClick={() => setLookToDelete(null)}>
                keep it ♡
              </button>
              <button className="modal-delete" onClick={confirmDelete}>
                yes, remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Looks