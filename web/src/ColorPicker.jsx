import "./ColorPicker.css"

const ColorPicker = ({ hex, multicolor, onHexChange, onMulticolorChange }) => (
  <div className="atelier-color-picker">
    <label className={multicolor ? "color-orb is-disabled" : "color-orb"}>
      <input
        type="color"
        value={hex || "#d6a637"}
        onChange={(e) => onHexChange(e.target.value)}
        disabled={multicolor}
        aria-label="pick a color"
      />
      <span
        className="color-orb-fill"
        style={{ background: hex || "transparent" }}
      />
    </label>

    <label className="multicolor-chip">
      <input
        type="checkbox"
        checked={multicolor}
        onChange={(e) => {
          onMulticolorChange(e.target.checked)
          if (e.target.checked) onHexChange("")
        }}
      />
      <span>multicolor</span>
    </label>

    {(hex || multicolor) && (
      <button
        type="button"
        className="color-clear-btn"
        onClick={() => {
          onHexChange("")
          onMulticolorChange(false)
        }}
      >
        clear
      </button>
    )}

    <span className="color-readout">
      {multicolor ? "multicolor" : hex ? hex.toUpperCase() : "no color"}
    </span>
  </div>
)

export default ColorPicker
