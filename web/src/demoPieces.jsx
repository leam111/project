import top1 from "./assets/top1.png"
import top2 from "./assets/top2.png"
import top3 from "./assets/top3.png"
import top4 from "./assets/top4.png"
import top5 from "./assets/top5.png"
import top6 from "./assets/top6.png"
import top7 from "./assets/top7.png"


import bottom1 from "./assets/bottom1.png"
import bottom2 from "./assets/bottom2.png"
import bottom3 from "./assets/bottom3.png"
import bottom4 from "./assets/bottom4.png"
import bottom5 from "./assets/bottom5.png"
import bottom6 from "./assets/bottom6.png"

import shoes1 from "./assets/shoes1.png"
import shoes2 from "./assets/shoes2.png"
import shoes3 from "./assets/shoes3.png"

import shoes4 from "./assets/shoes3.png"
import shoes5 from "./assets/shoes3.png"
import shoes6 from "./assets/shoes3.png"





export const TOPS = [
  { id: "top1", name: "Top 01", src: top1 },
  { id: "top2", name: "Top 02", src: top2 },
  { id: "top3", name: "Top 03", src: top3 },
  { id: "top4", name: "Top 04", src: top4 },
  { id: "top5", name: "Top 05", src: top5 },
  { id: "top6", name: "Top 06", src: top6 },
  { id: "top7", name: "Top 07", src: top7 },

]

export const BOTTOMS = [
  { id: "bottom1", name: "Bottom 01", src: bottom1 },
  { id: "bottom2", name: "Bottom 02", src: bottom2 },
  { id: "bottom3", name: "Bottom 03", src: bottom3 },
  { id: "bottom4", name: "Bottom 04", src: bottom4 },
  { id: "bottom5", name: "Bottom 05", src: bottom5 },
  { id: "bottom6", name: "Bottom 06", src: bottom6 },

]

export const SHOES = [
  { id: "shoes1", name: "Shoes 01", src: shoes1 },
  { id: "shoes2", name: "Shoes 02", src: shoes2 },
  { id: "shoes3", name: "Shoes 03", src: shoes3 },
  { id: "shoes4", name: "Shoes 04", src: shoes4 },
  { id: "shoes5", name: "Shoes 05", src: shoes5 },
  { id: "shoes6", name: "Shoes 06", src: shoes6 },
]

export const PieceSvg = ({ piece }) => {
  if (!piece) return null
  return (
    <img
      src={piece.src}
      alt={piece.name}
      className="demo-img"
      loading="eager"
      draggable="false"
    />
  )
}
