import { MULTICOLOR_GRADIENT } from "./colors"

const Swatch = ({ color, hex }) => {
  const background = color === "multicolor" ? MULTICOLOR_GRADIENT : hex
  return (
    <span
      style={{
        display: "inline-block",
        width: "16px",
        height: "16px",
        borderRadius: "50%",
        background: background,
        border: "1px solid #999",
        verticalAlign: "middle"
      }}
    />
  )
}

export default Swatch