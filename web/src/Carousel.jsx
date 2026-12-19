import "./Carousel.css"

const STEP = 115

const Carousel = ({ items, index }) => {
  const total = items.length

  const getOffset = (i) => {
    let offset = (i - index + total) % total
    if (offset > total / 2) {
      offset = offset - total
    }
    return offset
  }

  return (
    <div className="carousel">
      {items.map((item, i) => {
        const offset = getOffset(i)
        const isCenter = offset === 0
        const isSide = Math.abs(offset) === 1

        return (
          <div
            key={item.id}
            className="carousel-item"
            style={{
              transform: `translateX(calc(-50% + ${offset * STEP}px)) scale(${isCenter ? 1 : 0.7})`,
              opacity: isCenter ? 1 : isSide ? 0.45 : 0,
              zIndex: isCenter ? 2 : 1,
            }}
          >
            <img className="sticker" src={item.url} alt={item.name} />
          </div>
        )
      })}
    </div>
  )
}

export default Carousel