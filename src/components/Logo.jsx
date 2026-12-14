import React from 'react'
import './Logo.css'

export default function Logo({ className = '' }) {
  return (
    <div className={`cape-logo ${className}`}>
      <img src="/logo_black.png" alt="Cape Studio Logo" className="cape-logo__img" />
      <span className="cape-logo__text">CAPE STUDIO</span>
    </div>
  )
}
