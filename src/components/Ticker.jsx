import React from 'react'
import './Ticker.css'

export default function Ticker({ text, direction = 'left', baseSpeed = 40, className = '' }) {
  const items = [text, text, text, text]

  return (
    <div className={`ticker ${className}`} aria-hidden="true">
      <div className={`ticker__track ticker__track--${direction}`} style={{ '--ticker-duration': `${baseSpeed}s` }}>
        {items.map((t, i) => (
          <span key={i} className="ticker__item">
            {t}
            <span className="ticker__dot">·</span>
          </span>
        ))}
      </div>
      <div className={`ticker__track ticker__track--${direction}`} style={{ '--ticker-duration': `${baseSpeed}s` }}>
        {items.map((t, i) => (
          <span key={`dup-${i}`} className="ticker__item">
            {t}
            <span className="ticker__dot">·</span>
          </span>
        ))}
      </div>
    </div>
  )
}
