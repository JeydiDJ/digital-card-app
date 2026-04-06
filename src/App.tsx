import { useEffect, useRef, useState } from 'react'
import './App.css'
import logoUrl from './assets/logo/digi-card-logo.png'
import { HeroPanel } from './components/HeroPanel'
import { PreviewPanel } from './components/PreviewPanel'
import { StudioPanel } from './components/StudioPanel'
import { useCardStudio } from './hooks/useCardStudio'
import type { AppearanceMode } from './types/cards'
import { isCardReady } from './utils/cardHelpers'

function App() {
  const [mode, setMode] = useState<'wallet' | 'edit' | 'settings'>('wallet')
  const [isCardFullscreen, setIsCardFullscreen] = useState(false)
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false)
  const [showSplash, setShowSplash] = useState(true)
  const importBackupInputRef = useRef<HTMLInputElement | null>(null)
  const {
    activeCard,
    activePlatform,
    activeTheme,
    appearance,
    clearPhoto,
    defaultWalletPlatform,
    exportBackup,
    handlePhotoUpload,
    importBackup,
    installApp,
    installPrompt,
    isInstalled,
    isOnline,
    resetAllCards,
    setAppearance,
    setCardVisibility,
    setActivePlatform,
    setDefaultWalletPlatform,
    store,
    updateCard,
    updateStore,
    visibleWalletCards,
  } = useCardStudio()

  useEffect(() => {
    const isMobileViewport = window.matchMedia('(max-width: 768px)').matches
    const timeoutId = window.setTimeout(() => {
      setShowSplash(false)
    }, isMobileViewport ? 260 : 900)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [])

  const tabContent =
    mode === 'wallet' ? (
      <PreviewPanel
        activePlatform={activePlatform}
        cards={visibleWalletCards}
        onFullscreenChange={setIsCardFullscreen}
        onSelectPlatform={setActivePlatform}
        onToggleCardVisibility={setCardVisibility}
        store={store}
      />
    ) : mode === 'edit' ? (
      <StudioPanel
        activeCard={activeCard}
        activePlatform={activePlatform}
        activeTheme={activeTheme}
        onPhotoUpload={handlePhotoUpload}
        onSelectPlatform={setActivePlatform}
        store={store}
        updateCard={updateCard}
        updateStore={updateStore}
      />
    ) : (
      <aside className="studio-panel settings-panel ios-settings">
        <div className="ios-screen-title">
          <h2>Settings</h2>
        </div>

        <div className="ios-group">
          <div className="ios-group-label">Status</div>
          <div className="ios-section settings-list">
            <div className="settings-item ios-settings-item">
              <span>Connection</span>
              <strong>{isOnline ? 'Online' : 'Offline'}</strong>
            </div>

            <div className="settings-item ios-settings-item">
              <span>Install status</span>
              <strong>{isInstalled ? 'Installed' : 'Browser mode'}</strong>
            </div>

            <div className="settings-item ios-settings-item">
              <span>Saved cards</span>
              <strong>{store.cards.filter((card) => isCardReady(card, store)).length}</strong>
            </div>

            <div className="settings-item ios-settings-item">
              <span>Appearance</span>
              <strong>{appearance === 'auto' ? 'Auto' : appearance === 'dark' ? 'Dark' : 'Light'}</strong>
            </div>
          </div>
        </div>

        <div className="ios-group">
          <div className="ios-group-label">Appearance</div>
          <div className="ios-section ios-settings-section">
            <div className="ios-setting-stack">
              <p>Choose how the app looks on this device.</p>
              <div className="ios-segmented-control" role="radiogroup" aria-label="Appearance mode">
                {(['light', 'dark', 'auto'] as AppearanceMode[]).map((option) => (
                  <button
                    key={option}
                    className={appearance === option ? 'active' : ''}
                    onClick={() => setAppearance(option)}
                    type="button"
                    role="radio"
                    aria-checked={appearance === option}
                  >
                    {option === 'light' ? 'Light' : option === 'dark' ? 'Dark' : 'Auto'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="ios-group">
          <div className="ios-group-label">Default wallet card</div>
          <div className="ios-section ios-settings-section">
            <div className="ios-setting-stack">
              <p>Choose which card the Wallet tab should focus first.</p>
              <div className="ios-choice-grid" role="radiogroup" aria-label="Default wallet card">
                {store.cards.map((card) => (
                  <button
                    key={card.id}
                    className={defaultWalletPlatform === card.id ? 'active' : ''}
                    onClick={() => {
                      setDefaultWalletPlatform(card.id)
                      setActivePlatform(card.id)
                    }}
                    type="button"
                    role="radio"
                    aria-checked={defaultWalletPlatform === card.id}
                  >
                    {card.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="ios-group">
          <div className="ios-group-label">Backup</div>
          <div className="ios-section ios-actions">
            <button
              className="secondary-button ios-primary-button ios-action-button"
              onClick={exportBackup}
              type="button"
            >
              Export backup
            </button>

            <button
              className="secondary-button ios-action-button"
              onClick={() => importBackupInputRef.current?.click()}
              type="button"
            >
              Import backup
            </button>
            <input
              ref={importBackupInputRef}
              className="ios-hidden-input"
              type="file"
              accept="application/json"
              onChange={(event) => {
                importBackup(event.target.files?.[0] ?? null)
                event.target.value = ''
              }}
            />
          </div>
        </div>

        <div className="ios-group">
          <div className="ios-group-label">Actions</div>
          <div className="ios-section ios-actions">
            {!isInstalled && installPrompt ? (
              <button className="secondary-button ios-primary-button ios-action-button" onClick={installApp} type="button">
                Install app
              </button>
            ) : (
              <div className="ios-static-row">
                <span>Install app</span>
                <strong>{isInstalled ? 'Already installed' : 'Not available'}</strong>
              </div>
            )}

            <button
              className="secondary-button ios-action-button"
              onClick={clearPhoto}
              type="button"
            >
              Clear profile photo
            </button>

            <button
              className="secondary-button ios-danger-button ios-action-button"
              onClick={() => setIsResetConfirmOpen(true)}
              type="button"
            >
              Reset local card data
            </button>
          </div>
        </div>

        <div className="ios-group">
          <div className="ios-group-label">About & Help</div>
          <div className="ios-section ios-settings-section">
            <div className="ios-setting-stack">
              <strong>How it works</strong>
              <p>Build your profile in Edit, choose which cards appear in Wallet, then open any card full screen to share or download it.</p>
            </div>

            <div className="ios-setting-stack">
              <strong>Saving</strong>
              <p>Your card data is stored locally on this device, so normal app closes keep it, but clearing browser or app storage can remove it.</p>
            </div>

            <div className="ios-setting-stack">
              <strong>Contact card</strong>
              <p>The Contact template creates a vCard QR so most phones can open the add-contact flow after scanning.</p>
            </div>

            <div className="ios-setting-stack">
              <strong>Downloads</strong>
              <p>Use the bottom download icon from the expanded card view to save an image that matches what you see on screen.</p>
            </div>
          </div>
        </div>
      </aside>
    )

  return (
    <main className={`app-shell mode-${mode} ${isCardFullscreen ? 'card-open' : ''}`}>
      {showSplash ? (
        <div className="app-splash-screen" aria-hidden="true">
          <div className="app-splash-card">
            <img className="app-splash-logo" src={logoUrl} alt="Digi Card" />
            <span>Digi Card</span>
          </div>
        </div>
      ) : null}

      {!isCardFullscreen ? (
        <HeroPanel
          isOnline={isOnline}
          mode={mode}
        />
      ) : null}

      <section className={`workspace ${mode}`}>
        <div className="tab-content-panel">
          {tabContent}
        </div>
      </section>

      {isResetConfirmOpen ? (
        <div
          className="ios-modal-backdrop"
          onClick={() => setIsResetConfirmOpen(false)}
          role="presentation"
        >
          <div
            className="ios-modal"
            onClick={(event) => event.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reset-modal-title"
            aria-describedby="reset-modal-description"
          >
            <div className="ios-modal-copy">
              <h3 id="reset-modal-title">Reset all local card data?</h3>
              <p id="reset-modal-description">
                This clears your saved profile details, links, photo, and card settings from this device.
              </p>
            </div>
            <div className="ios-modal-actions">
              <button
                className="ios-modal-button"
                onClick={() => setIsResetConfirmOpen(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="ios-modal-button ios-modal-button-danger"
                onClick={() => {
                  resetAllCards()
                  setIsResetConfirmOpen(false)
                }}
                type="button"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {!isCardFullscreen ? (
        <nav className="ios-tabbar" aria-label="Primary tabs">
          <button
            className={mode === 'wallet' ? 'active' : ''}
            onClick={() => setMode('wallet')}
            type="button"
          >
            <span className="ios-tab-icon">◫</span>
            <span>Wallet</span>
          </button>
          <button
            className={mode === 'edit' ? 'active' : ''}
            onClick={() => setMode('edit')}
            type="button"
          >
            <span className="ios-tab-icon">✎</span>
            <span>Edit</span>
          </button>
          <button
            className={mode === 'settings' ? 'active' : ''}
            onClick={() => setMode('settings')}
            type="button"
          >
            <span className="ios-tab-icon">◎</span>
            <span>Settings</span>
          </button>
        </nav>
      ) : null}
    </main>
  )
}

export default App
