import { useState, useEffect } from "react"
import { supabase } from "./supabaseClient"
import { Link } from "react-router-dom"
import { API_URL } from "./api"
import ConfirmModal from "./ConfirmModal"
import Swatch from "./Swatch"
import ColorPicker from "./ColorPicker"
import { COLORS } from "./colors"

const Closet = ({ session }) => {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState("")
  const [address, setAddress] = useState("")
  const [category, setCategory] = useState("top")
  const [colorHex, setColorHex] = useState("")
  const [multicolor, setMulticolor] = useState(false)
  const [name, setName] = useState("")
  const [items, setItems] = useState([])
  const [loadingItems, setLoadingItems] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [uploading, setUploading] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)
  const [itemToEdit, setItemToEdit] = useState(null)
  const [editName, setEditName] = useState("")
  const [editColorHex, setEditColorHex] = useState("")
  const [editMulticolor, setEditMulticolor] = useState(false)
  const [editError, setEditError] = useState("")
  const [filter, setFilter] = useState("all")
  const [colorFilter, setColorFilter] = useState("all")
  const [search, setSearch] = useState("")

  const loadItems = async () => {
    try {
      const response = await fetch(`${API_URL}/getAll`, {
        headers: { Authorization: `Bearer ${session.access_token}` }
      })
      if (!response.ok) {
        setLoadError("could not load your closet, please try again")
        return
      }
      const data = await response.json()
      setItems(data)
      setLoadError("")
    } catch (error) {
      setLoadError("could not reach the server, please try again")
    } finally {
      setLoadingItems(false)
    }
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
    formData.append("color", multicolor ? "multicolor" : "")
    formData.append("color_hex", colorHex)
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

  const openEdit = (item) => {
    setItemToEdit(item)
    setEditName(item.name)
    setEditMulticolor(item.color === "multicolor")
    setEditColorHex(item.color_hex || "")
    setEditError("")
  }

  const saveItemEdit = async () => {
    const id = itemToEdit.id
    try {
      const response = await fetch(`${API_URL}/closet/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          name: editName,
          color: editMulticolor ? "multicolor" : "",
          color_hex: editColorHex
        })
      })
      const data = await response.json()
      if (!response.ok) {
        setEditError(data.detail)
        return
      }
      setItems(
        items.map((item) =>
          item.id === id
            ? { ...item, name: data.name, color: data.color, color_hex: data.color_hex }
            : item
        )
      )
      setItemToEdit(null)
      setResult("item updated")
    } catch (error) {
      setEditError("could not reach the server, please try again")
    }
  }

  const visibleItems = items.filter((item) => {
    const matchesType = filter === "all" || item.category === filter
    const matchesColor = colorFilter === "all" || item.color === colorFilter
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.trim().toLowerCase())
    return matchesType && matchesColor && matchesSearch
  })

  return (<>
    <h1>welcome to my closet frontenddd</h1>
    <button onClick={() => supabase.auth.signOut()}>Logout</button>
    <Link to="/shuffle">shuffle my outfits</Link>
    {" · "}
    <Link to="/settings">settings</Link>
    <p>Name:</p>
    <input type="text" value={name} onChange={(e) => setName(e.target.value)} />

    <select value={category} onChange={(e) => setCategory(e.target.value)}>
      <option value="top">Top</option>
      <option value="bottom">Bottom</option>
    </select>

    <p>Color (optional)</p>
    <ColorPicker
      hex={colorHex}
      multicolor={multicolor}
      onHexChange={setColorHex}
      onMulticolorChange={setMulticolor}
    />

    <p>Photo</p>
    <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />

    <button onClick={handleUpload} disabled={uploading}>Upload</button>

    <p>{result}</p>

    {address.length > 0 && <img src={address} alt="your new cutout" style={{ width: "150px" }} />}

    {loadingItems && <p>loading your closet...</p>}

    {loadError && (
      <div>
        <p>{loadError}</p>
        <button onClick={loadItems}>try again</button>
      </div>
    )}

    {!loadingItems && !loadError && items.length === 0 && (
      <p>your closet is empty, upload your first piece above ♡</p>
    )}

    {items.length > 0 && (
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginTop: "24px" }}>
        {["all", "top", "bottom"].map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            style={{
              cursor: "pointer",
              padding: "4px 14px",
              borderRadius: "999px",
              border: "1px solid #999",
              fontWeight: filter === type ? "700" : "400",
              background: filter === type ? "#ffe873" : "#fff"
            }}
          >
            {type === "all" ? "all" : `${type}s`}
          </button>
        ))}
        <select value={colorFilter} onChange={(e) => setColorFilter(e.target.value)}>
          <option value="all">all colors</option>
          {COLORS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span>{visibleItems.length} of {items.length}</span>
      </div>
    )}

    {items.length > 0 && visibleItems.length === 0 && (
      <p>no items match your filter</p>
    )}

    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
      gap: "16px",
      marginTop: "16px"
    }}>
      {visibleItems.map(item => (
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
          <p style={{ margin: 0, fontSize: "13px", color: "#888" }}>
            {item.category}
            {item.color && (
              <span> · <Swatch color={item.color} hex={item.color_hex} /></span>
            )}
          </p>
          <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "8px" }}>
            <button onClick={() => openEdit(item)} style={{ cursor: "pointer" }}>
              edit
            </button>
            <button onClick={() => setItemToDelete(item)} style={{ cursor: "pointer" }}>
              delete
            </button>
          </div>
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

    {itemToEdit && (
      <ConfirmModal
        variant="primary"
        title="Edit this item"
        text="Saved looks that use it will show the new name."
        confirmLabel="save"
        cancelLabel="cancel"
        onConfirm={saveItemEdit}
        onCancel={() => setItemToEdit(null)}
        body={
          <>
            <input
              className="confirm-input"
              type="text"
              maxLength={50}
              placeholder="item name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />
            <ColorPicker
              hex={editColorHex}
              multicolor={editMulticolor}
              onHexChange={setEditColorHex}
              onMulticolorChange={setEditMulticolor}
            />
            {editError && <p className="confirm-error">{editError}</p>}
          </>
        }
      >
        <img
          src={itemToEdit.url}
          alt={itemToEdit.name}
          style={{ width: "100px", height: "100px", objectFit: "contain" }}
        />
      </ConfirmModal>
    )}
  </>)
}
export default Closet