import React from 'react'
import './FlowingMenu.css'

export default function FlowingMenu({
  items = [],
  textColor = '#ffffff',
  bgColor = '#090909',
  marqueeBgColor = '#ffffff',
  marqueeTextColor = '#000000',
  borderColor = '#ffffff',
}) {
  return (
    <nav className="flowing-menu" style={{ '--fm-bg': bgColor, '--fm-border': borderColor }}>
      {items.map((item, i) => (
        <FlowingMenuItem
          key={i}
          item={item}
          textColor={textColor}
          marqueeBgColor={marqueeBgColor}
          marqueeTextColor={marqueeTextColor}
        />
      ))}
    </nav>
  )
}

function FlowingMenuItem({ item, textColor, marqueeBgColor, marqueeTextColor }) {
  const repeats = Array.from({ length: 6 })

  return (
    <a
      href={item.link}
      className="fm__row"
      style={{ '--fm-text': textColor, '--fm-marquee-bg': marqueeBgColor, '--fm-marquee-text': marqueeTextColor }}
    >
      <span className="fm__row-label">{item.text}</span>
      <span className="fm__row-arrow">↗</span>

      {/* Marquee overlay with pure GPU CSS animation */}
      <div className="fm__marquee">
        <div className="fm__marquee-track">
          {repeats.map((_, i) => (
            <span key={i} className="fm__marquee-text">{item.text} ·&nbsp;</span>
          ))}
        </div>
        <div className="fm__marquee-track">
          {repeats.map((_, i) => (
            <span key={`dup-${i}`} className="fm__marquee-text">{item.text} ·&nbsp;</span>
          ))}
        </div>
      </div>
    </a>
  )
}
