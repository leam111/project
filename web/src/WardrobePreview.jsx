const outline = "#3b2a20"

const Tee = ({ color }) => (
  <svg viewBox="0 0 100 100" className="piece-svg" aria-hidden="true">
    <path
      d="M30 12 L8 30 L21 45 L30 38 L30 90 L70 90 L70 38 L79 45 L92 30 L70 12 C63 22 37 22 30 12 Z"
      fill={color}
      stroke={outline}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path
      d="M37 13 C44 25 56 25 63 13"
      fill="none"
      stroke={outline}
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
)

const Skirt = ({ color }) => (
  <svg viewBox="0 0 100 100" className="piece-svg" aria-hidden="true">
    <path
      d="M30 20 H70 L92 86 H8 Z"
      fill={color}
      stroke={outline}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <rect x="30" y="14" width="40" height="9" rx="2" fill={color} stroke={outline} strokeWidth="3" />
    <path
      d="M40 24 L28 86 M50 24 V86 M60 24 L72 86"
      stroke={outline}
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.5"
    />
  </svg>
)

const Pants = ({ color }) => (
  <svg viewBox="0 0 100 100" className="piece-svg" aria-hidden="true">
    <path
      d="M28 10 H72 L80 90 H55 L50 40 L45 90 H20 Z"
      fill={color}
      stroke={outline}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M28 18 H72" stroke={outline} strokeWidth="2" opacity="0.5" />
  </svg>
)

const TOPS = ["#ff7eb6", "#ffe873", "#9bd4f5", "#d9c7ff"]

const BOTTOMS = [
  { Piece: Skirt, color: "#6f8fb8" },
  { Piece: Pants, color: "#4a3b36" },
  { Piece: Skirt, color: "#ff9ec7" },
  { Piece: Pants, color: "#fff2d6" },
]

const WardrobePreview = () => (
  <div className="preview scanlines" aria-hidden="true">
    <p className="preview-label">TODAY'S LOOK</p>

    <div className="slot">
      {TOPS.map((color, i) => (
        <div className="slot-piece" key={color} style={{ "--i": i }}>
          <Tee color={color} />
        </div>
      ))}
    </div>

    <div className="slot">
      {BOTTOMS.map(({ Piece, color }, i) => (
        <div className="slot-piece slot-piece-bottom" key={color + i} style={{ "--i": i }}>
          <Piece color={color} />
        </div>
      ))}
    </div>

    <p className="preview-caption">shuffle · keep · save</p>
  </div>
)

export default WardrobePreview