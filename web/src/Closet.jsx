import { useState, useEffect } from "react"
import { supabase } from "./supabaseClient"
import { Link } from "react-router-dom"
import "./Closet.css"
import { API_URL } from "./api"
import { APP_NAME } from "./brand"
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

  return (
    <div className="page">
      <header className="closet-header">
        <div>
          <p className="brand">{APP_NAME}</p>
          <h1>my closet ♡</h1>
        </div>
        <nav className="closet-nav">
          <Link className="btn btn-small" to="/shuffle">shuffle</Link>
          <Link className="btn btn-small" to="/looks">my looks</Link>
          <Link className="btn btn-small" to="/settings">settings</Link>
          <button className="btn btn-small" onClick={() => supabase.auth.signOut()}>
            logout
          </button>
        </nav>
      </header>

      <section className="card closet-section">
        <h2>add a piece</h2>
        <div className="form-grid">
          <label className="field">
            <span className="field-label">Name</span>
            <input
              className="input"
              type="text"
              maxLength={50}
              placeholder="e.g. pink jacket"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field-label">Category</span>
            <select
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="top">Top</option>
              <option value="bottom">Bottom</option>
            </select>
          </label>

          <div className="field">
            <span className="field-label">Color (optional)</span>
            <ColorPicker
              hex={colorHex}
              multicolor={multicolor}
              onHexChange={setColorHex}
              onMulticolorChange={setMulticolor}
            />
          </div>

          <label className="field">
            <span className="field-label">Photo</span>
            <input
              className="input"
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </label>
        </div>

        <div className="upload-actions">
          <button className="btn btn-primary" onClick={handleUpload} disabled={uploading}>
            {uploading ? "working..." : "Upload"}
          </button>
          {result && <span className="muted">{result}</span>}
          {address.length > 0 && (
            <img className="upload-preview" src={address} alt="your new cutout" />
          )}
        </div>
      </section>

      {loadingItems && <p className="empty-state">loading your closet...</p>}

      {loadError && (
        <div className="empty-state">
          <p className="error-text">{loadError}</p>
          <button className="btn" onClick={loadItems}>try again</button>
        </div>
      )}

      {!loadingItems && !loadError && items.length === 0 && (
        <p className="empty-state">your closet is empty, upload your first piece above ♡</p>
      )}

      {items.length > 0 && (
        <div className="card row closet-section">
          {["all", "top", "bottom"].map((type) => (
            <button
              key={type}
              className={filter === type ? "btn btn-small active" : "btn btn-small"}
              onClick={() => setFilter(type)}
            >
              {type === "all" ? "all" : `${type}s`}
            </button>
          ))}
          <select
            className="input"
            value={colorFilter}
            onChange={(e) => setColorFilter(e.target.value)}
          >
            <option value="all">all colors</option>
            {COLORS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            className="input"
            type="text"
            placeholder="search by name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="muted">{visibleItems.length} of {items.length}</span>
        </div>
      )}

      {items.length > 0 && visibleItems.length === 0 && (
        <p className="empty-state">no items match your filter</p>
      )}

      <div className="item-grid">
        {visibleItems.map((item) => (
          <div key={item.id} className="card item-card">
            <img src={item.url} alt={item.name} />
            <p className="item-name">{item.name}</p>
            <div className="item-meta">
              <span className="tag">{item.category}</span>
              {item.color && <Swatch color={item.color} hex={item.color_hex} />}
            </div>
            <div className="item-actions">
              <button className="btn btn-small" onClick={() => openEdit(item)}>
                edit
              </button>
              <button className="btn btn-small" onClick={() => setItemToDelete(item)}>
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
    </div>
  )
}
export default Closet