import { memo } from 'react'
import logoUrl from '../assets/logo/digi-card-logo.png'

type HeroPanelProps = {
  isOnline: boolean
  mode: 'wallet' | 'edit' | 'settings'
}

export const HeroPanel = memo(function HeroPanel({
  isOnline,
  mode,
}: HeroPanelProps) {
  return (
    <nav className="hero-panel app-navbar" aria-label="Primary">
      <div className="ios-nav-header">
        <div className="ios-nav-spacer" aria-hidden="true" />

        <div className="brand-block navbar-brand">
          <img className="navbar-logo" src={logoUrl} alt="Digi Card" />
          <span>{mode === 'wallet' ? 'Card Wallet' : mode === 'edit' ? 'Card Editor' : 'App Settings'}</span>
        </div>

        <div className="ios-nav-status">
          <div className={`status-pill ${isOnline ? 'online' : 'offline'}`}>
            {isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
      </div>
    </nav>
  )
})
