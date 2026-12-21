import { useState } from "react"
import { TOPS, BOTTOMS, SHOES, PieceSvg } from "./demoPieces"

const pickDifferent = (length, current, rng = Math.random) => {
  if (length <= 1) return current
  let next = Math.floor(rng() * length)
  if (next === current) next = (current + 1) % length
  return next
}

const RackSlot = ({ slotCode, label, items, index, locked, onPrev, onNext, onToggleLock }) => {
  const piece = items[index]
  return (
    <article className={locked ? "demo-card is-locked" : "demo-card"}>
      <div className="demo-card-head">
        <span className="demo-card-label">{slotCode} · {label}</span>
        <span className="demo-card-count">{index + 1}/{items.length}</span>
      </div>

      <div className="demo-piece" key={piece.id}>
        <PieceSvg piece={piece} />
      </div>

      <span className="demo-piece-name">{piece.name}</span>

      <div className="demo-controls">
        <button
          type="button"
          className="demo-arrow"
          onClick={onPrev}
          disabled={locked}
          aria-label={`Previous ${label}`}
        >
          ‹
        </button>
        <button
          type="button"
          className={locked ? "demo-lock is-on" : "demo-lock"}
          onClick={onToggleLock}
          aria-pressed={locked}
        >
          {locked ? "Locked" : "Lock"}
        </button>
        <button
          type="button"
          className="demo-arrow"
          onClick={onNext}
          disabled={locked}
          aria-label={`Next ${label}`}
        >
          ›
        </button>
      </div>
    </article>
  )
}

const LandingDemo = () => {
  const [topIdx, setTopIdx] = useState(0)
  const [bottomIdx, setBottomIdx] = useState(0)
  const [shoeIdx, setShoeIdx] = useState(0)
  const [locks, setLocks] = useState({ top: false, bottom: false, shoe: false })
  const [spins, setSpins] = useState(0)

  const step = (setter, length, delta) =>
    setter((prev) => (prev + delta + length) % length)

  const toggleLock = (key) =>
    setLocks((prev) => ({ ...prev, [key]: !prev[key] }))

  const surprise = () => {
    if (!locks.top) setTopIdx((prev) => pickDifferent(TOPS.length, prev))
    if (!locks.bottom) setBottomIdx((prev) => pickDifferent(BOTTOMS.length, prev))
    if (!locks.shoe) setShoeIdx((prev) => pickDifferent(SHOES.length, prev))
    setSpins((n) => n + 1)
  }

  const allLocked = locks.top && locks.bottom && locks.shoe

  return (
    <div className="demo">
      <div className="demo-topbar">
        <span className="demo-issue">RACK NO. 01 · SAMPLE WARDROBE</span>
        <span className="demo-spins">
          {spins === 0 ? "Ready to pair" : `${spins} ${spins === 1 ? "pairing" : "pairings"} tested`}
        </span>
      </div>

      <div className="demo-stage">
        <RackSlot
          slotCode="01"
          label="Top"
          items={TOPS}
          index={topIdx}
          locked={locks.top}
          onPrev={() => step(setTopIdx, TOPS.length, -1)}
          onNext={() => step(setTopIdx, TOPS.length, 1)}
          onToggleLock={() => toggleLock("top")}
        />
        <RackSlot
          slotCode="02"
          label="Bottom"
          items={BOTTOMS}
          index={bottomIdx}
          locked={locks.bottom}
          onPrev={() => step(setBottomIdx, BOTTOMS.length, -1)}
          onNext={() => step(setBottomIdx, BOTTOMS.length, 1)}
          onToggleLock={() => toggleLock("bottom")}
        />
        <RackSlot
          slotCode="03"
          label="Shoes"
          items={SHOES}
          index={shoeIdx}
          locked={locks.shoe}
          onPrev={() => step(setShoeIdx, SHOES.length, -1)}
          onNext={() => step(setShoeIdx, SHOES.length, 1)}
          onToggleLock={() => toggleLock("shoe")}
        />
      </div>

      <div className="demo-footer">
        <button
          type="button"
          className="demo-surprise"
          onClick={surprise}
          disabled={allLocked}
        >
          {allLocked ? "All pieces locked" : "Shuffle unlocked pieces"}
        </button>
        <p className="demo-note">
          {allLocked
            ? "Unlock at least one slot to shuffle again."
            : "Lock any piece you want to keep, then cycle the rest."}
        </p>
      </div>
    </div>
  )
}

export default LandingDemo
