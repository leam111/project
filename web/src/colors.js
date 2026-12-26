// The API (main.py COLORS) is the source of truth. Keep these names identical.
export const COLORS = ["black", "white", "grey", "beige", "brown", "red", "pink", "orange", "yellow", "green", "teal", "blue", "purple", "multicolor"]

export const MULTICOLOR_GRADIENT = "linear-gradient(135deg, #e53935, #fdd835, #43a047, #1e88e5)"

// One swatch per color family (multicolor is handled separately).
// Each hex was checked against color_family() in main.py, so the API
// gives back the same family name. If you change the thresholds in
// color_family(), check these again.
export const SWATCHES = [
  { name: "black", hex: "#141414" },
  { name: "white", hex: "#fafafa" },
  { name: "grey", hex: "#9aa0a6" },
  { name: "beige", hex: "#d8c8ac" },
  { name: "brown", hex: "#7b4f2c" },
  { name: "red", hex: "#d32f2f" },
  { name: "pink", hex: "#f4a6c6" },
  { name: "orange", hex: "#fb8c00" },
  { name: "yellow", hex: "#fdd835" },
  { name: "green", hex: "#43a047" },
  { name: "teal", hex: "#26c6c6" },
  { name: "blue", hex: "#1e88e5" },
  { name: "purple", hex: "#8e5bd9" },
]