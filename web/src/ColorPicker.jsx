const ColorPicker = ({ hex, multicolor, onHexChange, onMulticolorChange }) => (
  <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
    <input
      type="color"
      value={hex || "#cccccc"}
      onChange={(e) => onHexChange(e.target.value)}
      disabled={multicolor}
      aria-label="pick a color"
      style={{ width: "44px", height: "44px", padding: 0, border: "none", background: "none", cursor: "pointer" }}
    />
    <label>
      <input
        type="checkbox"
        checked={multicolor}
        onChange={(e) => {
          onMulticolorChange(e.target.checked)
          if (e.target.checked) onHexChange("")
        }}
      />
      {" "}multicolor
    </label>
    {(hex || multicolor) && (
      <button
        type="button"
        onClick={() => {
          onHexChange("")
          onMulticolorChange(false)
        }}
      >
        clear
      </button>
    )}
    <span style={{ fontSize: "13px", color: "#888" }}>
      {multicolor ? "multicolor" : hex ? hex : "no color"}
    </span>
  </div>
)

export default ColorPicker