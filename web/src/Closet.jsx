import { useState, useEffect } from "react"
import { supabase } from "./supabaseClient"
import { Link } from "react-router-dom"
import { API_URL } from "./api"
import ConfirmModal from "./ConfirmModal"

const Closet = ({ session }) => {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState("")
  const [address, setAddress] = useState("")
  const [category, setCategory] = useState("top")
  const [name, setName] = useState("")
  const [items, setItems] = useState([])
  const [uploading, setUploading] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)

  const loadItems = () => {
    fetch(`${API_URL}/getAll`, {
      headers: { Authorization: `Bearer ${session.access_token}` }
    })
      .then((response) => response.json())
      .then((data) => setItems(data))
      .catch((err) => console.log(err))
  }

  useEffect(() => {
    if (session) loadItems()
  }, [session])

  const handleUpload = async () => {
    if (!file) {
      setResult("choose a photo first")
      return
    }
    if (name.trim() === "") {
      setResult("give your item a name")
      return
    }

    setResult("working ....")
    setAddress("")

    const formData = new FormData()
    formData.append("file", file)
    formData.append("name", name)
    formData.append("category", category)
    setUploading(true)

    try {
      const response = await fetch(`${API_URL}/cutout`, {
        method: "POST",
        body: formData,
        headers: { Authorization: `Bearer ${session.access_token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setAddress(data.url)
        setResult("cutout done")
        loadItems()
      } else {
        setResult(data.detail)
      }
    } catch (error) {
      setResult("could not reach the server, please try again")
    } finally {
      setUploading(false)
    }
  }

  const confirmDelete = async () => {
    const id = itemToDelete.id
    setItemToDelete(null)
    try {
      const response = await fetch(`${API_URL}/closet/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.access_token}` }
      })
      if (!response.ok) {
        setResult("could not remove this item, please try again")
        return
      }
      setItems(items.filter((item) => item.id !== id))
      setResult("item removed")
    } catch (error) {
      setResult("could not reach the server, please try again")
    }
  }

  return (<>
    <h1>welcome to my closet frontenddd</h1>
    <button onClick={() => supabase.auth.signOut()}>Logout</button>
    <Link to="/shuffle">shuffle my outfits</Link>

    <p>Name:</p>
    <input type="text" value={name} onChange={(e) => setName(e.target.value)} />

    <select value={category} onChange={(e) => setCategory(e.target.value)}>
      <option value="top">Top</option>
      <option value="bottom">Bottom</option>
    </select>

    <p>Photo</p>
    <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />

    <button onClick={handleUpload} disabled={uploading}>Upload</button>

    <p>{result}</p>

    {address.length > 0 && <img src={address} alt="your new cutout" style={{ width: "150px" }} />}

    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
      gap: "16px",
      marginTop: "24px"
    }}>
      {items.map(item => (
        <div key={item.id} style={{
          background: "#fff",
          borderRadius: "12px",
          padding: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          textAlign: "center"
        }}>
          <img
            src={item.url}
            alt={item.name}
            style={{ width: "100%", height: "180px", objectFit: "contain" }}
          />
          <p style={{ margin: "8px 0 0", fontWeight: "600" }}>{item.name}</p>
          <p style={{ margin: 0, fontSize: "13px", color: "#888" }}>{item.category}</p>
          <button
            onClick={() => setItemToDelete(item)}
            style={{ marginTop: "8px", cursor: "pointer" }}
          >
            delete
          </button>
        </div>
      ))}
    </div>

    {itemToDelete && (
      <ConfirmModal
        title="Remove this item?"
        text={`${itemToDelete.name} will leave your closet. Any saved looks that use it will be removed too.`}
        confirmLabel="yes, remove"
        cancelLabel="keep it ♡"
        onConfirm={confirmDelete}
        onCancel={() => setItemToDelete(null)}
      >
        <img
          src={itemToDelete.url}
          alt={itemToDelete.name}
          style={{ width: "100px", height: "100px", objectFit: "contain" }}
        />
      </ConfirmModal>
    )}
  </>)
}
export default Closet