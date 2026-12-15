import React from 'react'
import './Logo.css'

export default function Logo({ className = '' }) {
  return (
    <div className={`cape-logo ${className}`}>
      <img src="/logo_black.png" alt="Cape Studio" className="cape-logo__img" />
    </div>
  )
}
