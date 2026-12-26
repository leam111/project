import "./ColorPicker.css"
import { SWATCHES, MULTICOLOR_GRADIENT } from "./colors"

const ColorPicker = ({ hex, multicolor, onHexChange, onMulticolorChange }) => {
  const current = (hex || "").toLowerCase()
  const matchedSwatch = SWATCHES.find((swatch) => swatch.hex === current)
  // a custom shade: there is a hex, but it is not one of the swatches
  const isCustom = !multicolor && current !== "" && !matchedSwatch

  const pickSwatch = (swatch) => {
    onMulticolorChange(false)
    onHexChange(swatch.hex)
  }

  const pickMulticolor = () => {
    onMulticolorChange(true)
    onHexChange("")
  }

  const pickCustom = (event) => {
    onMulticolorChange(false)
    onHexChange(event.target.value)
  }

  let readout = "pick a color"
  if (multicolor) readout = "multicolor"
  else if (matchedSwatch) readout = matchedSwatch.name
  else if (isCustom) readout = current.toUpperCase()

  return (
    <div className="atelier-color-picker">
      <div className="swatch-row" role="group" aria-label="choose a color">
        {SWATCHES.map((swatch) => (
          <button
            key={swatch.name}
            type="button"
            className={matchedSwatch === swatch ? "swatch-btn is-selected" : "swatch-btn"}
            style={{ background: swatch.hex }}
            onClick={() => pickSwatch(swatch)}
            aria-label={swatch.name}
            aria-pressed={matchedSwatch === swatch}
            title={swatch.name}
          />
        ))}

        <button
          type="button"
          className={multicolor ? "swatch-btn is-selected" : "swatch-btn"}
          style={{ background: MULTICOLOR_GRADIENT }}
          onClick={pickMulticolor}
          aria-label="multicolor"
          aria-pressed={multicolor}
          title="multicolor"
        />

        {/* the browser's own color panel opens only when this is clicked */}
        <label className={isCustom ? "custom-chip is-selected" : "custom-chip"}>
          <span
            className="custom-dot"
            style={isCustom ? { background: current } : undefined}
            aria-hidden="true"
          />
          custom
          <input
            type="color"
            value={current || "#d6a637"}
            onChange={pickCustom}
            aria-label="pick a custom color"
          />
        </label>
      </div>

      <span className="color-readout">{readout}</span>
    </div>
  )
}

export default ColorPicker