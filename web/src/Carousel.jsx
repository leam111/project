import "./Carousel.css"

const STEP = 115

const Carousel = ({ items, index }) => {
  const total = items.length

  if (!total) return null

  const getOffset = (i) => {
    let offset = (i - index + total) % total
    if (offset > total / 2) {
      offset -= total
    }
    return offset
  }

  return (
    <div className="carousel" role="region" aria-label="Garment rack">
      {items.map((item, i) => {
        const offset = getOffset(i)
        const isCenter = offset === 0
        const isSide = Math.abs(offset) === 1
        const isVisible = isCenter || isSide

        return (
          <div
            key={item.id}
            className={isCenter ? "carousel-item is-center" : "carousel-item"}
            style={{
              transform: `translateX(calc(-50% + ${offset * STEP}px)) scale(${isCenter ? 1 : 0.7})`,
              opacity: isCenter ? 1 : isSide ? 0.45 : 0,
              zIndex: isCenter ? 3 : isSide ? 2 : 0,
              pointerEvents: isVisible ? "auto" : "none",
            }}
          >
            <img className="sticker" src={item.url} alt={item.name} loading="lazy" />
          </div>
        )
      })}
    </div>
  )
}

export default Carousel
