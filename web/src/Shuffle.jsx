import { useState, useEffect } from "react"
import { Link } from "react-router-dom"

const Shuffle = ({ session }) => {
  const [items, setItems] = useState([])
  const [topIndex, setTopIndex] = useState(0)
  const [bottomIndex, setBottomIndex] = useState(0)

  const tops = items.filter(item => item.category === "top")
  const bottoms = items.filter(item => item.category === "bottom")

  const currentTop = tops[topIndex]
  const currentBottom = bottoms[bottomIndex]

  const nextTop = () => setTopIndex((topIndex + 1) % tops.length)
  const prevTop = () => setTopIndex((topIndex - 1 + tops.length) % tops.length)

  const nextBottom = () => setBottomIndex((bottomIndex + 1) % bottoms.length)
  const prevBottom = () => setBottomIndex((bottomIndex - 1 + bottoms.length) % bottoms.length)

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

const surprise=()=>{
    setTopIndex(Math.floor(Math.random()* tops.length))
    setBottomIndex(Math.floor(Math.random()* bottoms.length))
}


  return (<>
    <p>{tops.length} tops and {bottoms.length} bottoms</p>
    <Link to="/">back to my closet</Link>

    <div>
      {currentTop && <img src={currentTop.url} style={{ width: "200px" }} />}
      {currentTop && <p>{currentTop.name}</p>}
      {tops.length > 0 && (
        <div>
          <button onClick={prevTop}>◀</button>
          <button onClick={nextTop}>▶</button>
        </div>
      )}
      {tops.length === 0 && <p>add a top to your closet first</p>}
    </div>

    <div>
      {currentBottom && <img src={currentBottom.url} style={{ width: "200px" }} />}
      {currentBottom && <p>{currentBottom.name}</p>}
      {bottoms.length > 0 && (
        <div>
          <button onClick={prevBottom}>◀</button>
          <button onClick={nextBottom}>▶</button>
        </div>
      )}
      {bottoms.length === 0 && <p>add a bottom to your closet first</p>}
    
    
    {tops.length > 0 && bottoms.length > 0 && (
  <button onClick={surprise}>Surprise me ✦</button>
)}
    </div>
  </>)
}
export default Shuffle