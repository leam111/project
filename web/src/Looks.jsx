import { useState, useEffect } from "react"
import { Link } from "react-router-dom"

const Looks = ({ session }) => {
  const [looks, setLooks] = useState([])
  const [loading, setLoading] = useState(true)

  const loadLooks = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/outfits", {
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

  useEffect(() => {
    if (session) loadLooks()
  }, [session])



  

  return (
    <div>
      <Link to="/shuffle">back to shuffle</Link>
      <h1>My looks</h1>

      {loading && <p>loading...</p>}

      {!loading && looks.length === 0 && (
        <p>no saved looks yet, go shuffle and save one!</p>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {looks.map((look) => (
          <div key={look.id}>
            <img src={look.top.url} alt={look.top.name} style={{ width: "120px" }} />
            <img src={look.bottom.url} alt={look.bottom.name} style={{ width: "120px" }} />
            <p>{look.top.name} + {look.bottom.name}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Looks