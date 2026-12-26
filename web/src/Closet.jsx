import { useState, useEffect } from "react"
import "./Closet.css"
import { API_URL } from "./api"
import { APP_NAME } from "./brand"
import ConfirmModal from "./ConfirmModal"
import Swatch from "./Swatch"
import ColorPicker from "./ColorPicker"
import { COLORS } from "./colors"
import { CATEGORIES, CATEGORY_LABELS, CATEGORY_PLURALS } from "./categories"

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
    if (!colorChosen) {
      setResult("pick a color for this piece")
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
        setName("")
        setFile(null)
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
    if (!editMulticolor && editColorHex === "") {
      setEditError("pick a color for this piece")
      return
    }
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

  // a color is chosen when "multicolor" is on, or a color was picked on the wheel
  const colorChosen = multicolor || colorHex !== ""

  const topCount = items.filter((i) => i.category === "top").length  
  const bottomCount = items.filter((i) => i.category === "bottom").length
  const shoesCount = items.filter((i) => i.category === "shoes").length

  return (
    <div className="closet-shell">
      <div className="closet-plaid-bg" aria-hidden="true" />

      <div className="closet-container">
        {/* Header */}
        <header className="closet-header">
          <div className="closet-title-block">
            <span className="closet-eyebrow">
              <span className="closet-sparkle" aria-hidden="true">✦</span>
              {APP_NAME} · WARDROBE
            </span>
            <h1 className="closet-title">My Closet</h1>
            <div className="closet-stats">
              <span><strong>{items.length}</strong> pieces</span>
              <span className="dot" aria-hidden="true">·</span>
              <span><strong>{topCount}</strong> tops</span>
              <span className="dot" aria-hidden="true">·</span>
              <span><strong>{bottomCount}</strong> bottoms</span>
              <span className="dot" aria-hidden="true">·</span>
              <span><strong>{shoesCount}</strong> shoes</span>
            </div>
          </div>
        </header>

        {/* Upload Studio */}
        <section className="atelier-card upload-studio">
          <div className="studio-head">
            <div>
              <span className="studio-kicker">NEW ARRIVAL</span>
              <h2 className="studio-title">Add a piece</h2>
            </div>
            {address.length > 0 && (
              <div className="preview-chip">
                <img className="upload-preview" src={address} alt="your new cutout" />
                <span>Cutout ready</span>
              </div>
            )}
          </div>

          <div className="form-grid">
            <label className="studio-field">
              <span className="studio-label">Piece name</span>
              <input
                className="studio-input"
                type="text"
                maxLength={50}
                placeholder="e.g. Yellow plaid blazer"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <label className="studio-field">
              <span className="studio-label">Category</span>
              <select
                className="studio-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </label>

            <div className="studio-field">
              <span className="studio-label">Color</span>
              <ColorPicker
                hex={colorHex}
                multicolor={multicolor}
                onHexChange={setColorHex}
                onMulticolorChange={setMulticolor}
              />
            </div>

            <label className="studio-field">
              <span className="studio-label">Photo</span>
              <input
                className="studio-input studio-file"
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </label>
          </div>

          <div className="upload-actions">
                     <button
              className="btn-atelier-primary"
              onClick={handleUpload}
              disabled={uploading || !colorChosen}
            >
              {uploading ? "Cutting out..." : "Upload & Cut Out ✦"}
            </button>
            {!colorChosen && !result && (
              <span className="upload-status">pick a color to continue</span>
            )}
            {result && <span className="upload-status">{result}</span>}
          </div>
        </section>

        {/* Loading / Error / Empty */}
        {loadingItems && (
          <div className="atelier-empty">
            <p>Opening your wardrobe...</p>
          </div>
        )}

        {loadError && (
          <div className="atelier-empty">
            <p className="error-text">{loadError}</p>
            <button className="btn-atelier-ghost" onClick={loadItems}>
              Try again
            </button>
          </div>
        )}

        {!loadingItems && !loadError && items.length === 0 && (
          <div className="atelier-empty">
            <p className="empty-script">“As if this closet were empty.”</p>
            <p className="empty-sub">Upload your first piece above to start curating looks.</p>
          </div>
        )}

        {/* Filter Toolbar */}
        {items.length > 0 && (
          <div className="atelier-card filter-bar">
            <div className="filter-pills">
              {["all", ...CATEGORIES].map((type) => (
                <button
                  key={type}
                  className={filter === type ? "filter-pill is-active" : "filter-pill"}
                  onClick={() => setFilter(type)}
                >
                  {type === "all" ? "All" : CATEGORY_PLURALS[type]}
                </button>
              ))}
            </div>

            <div className="filter-controls">
              <select
                className="studio-input filter-select"
                value={colorFilter}
                onChange={(e) => setColorFilter(e.target.value)}
              >
                <option value="all">All colors</option>
                {COLORS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <input
                className="studio-input filter-search"
                type="text"
                placeholder="Search by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <span className="filter-count">
                {visibleItems.length} / {items.length}
              </span>
            </div>
          </div>
        )}

        {items.length > 0 && visibleItems.length === 0 && (
          <div className="atelier-empty">
            <p>No pieces match your current filter.</p>
          </div>
        )}

        {/* Garment Grid */}
        <div className="item-grid">
          {visibleItems.map((item) => (
            <article key={item.id} className="item-card">
              <div className="item-stage">
                <span className="item-badge">{item.category}</span>
                <img src={item.url} alt={item.name} loading="lazy" />
              </div>

              <div className="item-info">
                <p className="item-name">{item.name}</p>
                <div className="item-meta">
                  {item.color ? (
                    <Swatch color={item.color} hex={item.color_hex} />
                  ) : (
                    <span className="item-nocolor">needs a color</span>
                  )}                </div>
              </div>

              <div className="item-actions">
                <button className="action-btn" onClick={() => openEdit(item)}>
                  Edit
                </button>
                <button
                  className="action-btn action-btn-danger"
                  onClick={() => setItemToDelete(item)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Modals */}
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
    </div>
  )
}

export default Closet