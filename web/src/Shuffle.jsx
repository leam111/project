import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import "./Shuffle.css"

const Shuffle = ({ session }) => {
  const [items, setItems] = useState([])
  const [topIndex, setTopIndex] = useState(0)
  const [bottomIndex, setBottomIndex] = useState(0)
  const [topLocked, setTopLocked] = useState(false)
  const [bottomLocked, setBottomLocked] = useState(false)
  const [message,setMessage]=useState("")
  const [saving, setSaving] = useState(false)
const [saved, setSaved] = useState(false)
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
      const response = await fetch("http://127.0.0.1:8000/outfits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          top_id: currentTop.id,
          bottom_id: currentBottom.id,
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
  }, [topIndex, bottomIndex])

  const loadItems = () => {
    fetch("http://127.0.0.1:8000/getAll", {
      headers: { Authorization: `Bearer ${session.access_token}` }
    })
      .then((response) => response.json())
      .then((data) => setItems(data))
      .catch((err) => console.log(err))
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
        <p className="count-badge">{tops.length} tops and {bottoms.length} bottoms</p>
      </header>

      <div className="stage">
        <div className={topLocked ? "piece locked" : "piece"}>
          <span className="piece-label">TOP</span>
          <div className="sticker-box">
            {currentTop && <img className="sticker" src={currentTop.url} alt={currentTop.name} />}
          </div>
          {currentTop && <p className="piece-name">{currentTop.name}</p>}
          <button className="lock-btn" onClick={() => setTopLocked(!topLocked)}>
            {topLocked ? "🔒 kept" : "🔓 keep this"}
          </button>
          {tops.length > 0 && (
            <div className="controls">
              <button className="arrow-btn" onClick={prevTop} disabled={topLocked}>◀</button>
              <button className="arrow-btn" onClick={nextTop} disabled={topLocked}>▶</button>
            </div>
          )}
          {tops.length === 0 && <p className="empty-msg">add a top to your closet first</p>}
        </div>

        <div className={bottomLocked ? "piece locked" : "piece"}>
          <span className="piece-label">BOTTOM</span>
          <div className="sticker-box">
            {currentBottom && <img className="sticker" src={currentBottom.url} alt={currentBottom.name} />}
          </div>
          {currentBottom && <p className="piece-name">{currentBottom.name}</p>}
          <button className="lock-btn" onClick={() => setBottomLocked(!bottomLocked)}>
            {bottomLocked ? "🔒 kept" : "🔓 keep this"}
          </button>
          {bottoms.length > 0 && (
            <div className="controls">
              <button className="arrow-btn" onClick={prevBottom} disabled={bottomLocked}>◀</button>
              <button className="arrow-btn" onClick={nextBottom} disabled={bottomLocked}>▶</button>
            </div>
          )}
          {bottoms.length === 0 && <p className="empty-msg">add a bottom to your closet first</p>}
        </div>
      </div>

          <div className="actions">
        {tops.length > 0 && bottoms.length > 0 && (
          <button className="surprise-btn" onClick={surprise} disabled={topLocked && bottomLocked}>
            Surprise me ✦
          </button>
        )}
             {currentTop && currentBottom && (
          <button className="save-btn" onClick={saveLook} disabled={saving || saved}>
            {saved ? "Saved ♡" : "Save this look ♡"}
          </button>
        )}
        {message && <p className="save-message">{message}</p>}
        <p className="hint">tap "keep this" on a piece to hold it while you shuffle</p>
      </div>






    </div>
  )
}
export default Shuffle