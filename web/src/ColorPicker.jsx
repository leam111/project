const ColorPicker = ({ hex, multicolor, onHexChange, onMulticolorChange }) => (
  <div className="row">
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
        className="btn btn-small"
        onClick={() => {
          onHexChange("")
          onMulticolorChange(false)
        }}
      >
        clear
      </button>
    )}
    <span className="muted">
      {multicolor ? "multicolor" : hex ? hex : "no color"}
    </span>
  </div>
)

export default ColorPicker