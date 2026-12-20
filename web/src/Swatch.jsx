import { MULTICOLOR_GRADIENT } from "./colors"

const Swatch = ({ color, hex }) => {
  const isMulticolor = color === "multicolor"
  const background = isMulticolor ? MULTICOLOR_GRADIENT : hex || "transparent"

  return (
    <span
      title={isMulticolor ? "multicolor" : hex || color || "color"}
      aria-label={isMulticolor ? "multicolor" : hex || color || "color"}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.4rem",
        verticalAlign: "middle",
      }}
    >
      <span
        style={{
          display: "inline-block",
          width: "16px",
          height: "16px",
          borderRadius: "50%",
          background,
          border: "1.5px solid rgba(29, 23, 28, 0.24)",
          boxShadow: "0 0 0 2px rgba(255, 255, 255, 0.9), 0 2px 6px rgba(29, 23, 28, 0.12)",
          flexShrink: 0,
        }}
      />
    </span>
  )
}

export default Swatch
