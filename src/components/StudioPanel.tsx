import { memo, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { platformThemes } from '../data/platformThemes'
import type { CardStore, PlatformId, PlatformTheme } from '../types/cards'
import { platformUsesHandle } from '../utils/cardHelpers'

type StudioPanelProps = {
  activeCard: CardStore['cards'][number]
  activePlatform: PlatformId
  activeTheme: PlatformTheme
  onPhotoUpload: (file: File | null) => void
  onSelectPlatform: (platformId: PlatformId) => void
  store: CardStore
  updateCard: (
    platformId: PlatformId,
    field: keyof CardStore['cards'][number],
    value: string,
  ) => void
  updateStore: <K extends keyof CardStore>(key: K, value: CardStore[K]) => void
}

export const StudioPanel = memo(function StudioPanel({
  activeCard,
  activePlatform,
  activeTheme,
  onPhotoUpload,
  onSelectPlatform,
  store,
  updateCard,
  updateStore,
}: StudioPanelProps) {
  const isContactCard = activePlatform === 'contact'
  const showHandleField = platformUsesHandle(activePlatform)
  const [isTemplateMenuOpen, setIsTemplateMenuOpen] = useState(false)
  const [isPhotoToolsOpen, setIsPhotoToolsOpen] = useState(false)
  const [showOptionalFields, setShowOptionalFields] = useState(false)
  const readyCardCount = useMemo(
    () =>
      store.cards.filter((card) =>
        card.id === 'contact'
          ? Boolean(
              store.profileName.trim() &&
                (store.phone.trim() || store.email.trim() || store.website.trim()),
            )
          : Boolean(card.url.trim()),
      ).length,
    [store.cards, store.email, store.phone, store.profileName, store.website],
  )

  useEffect(() => {
    setShowOptionalFields(false)
  }, [activePlatform])

  useEffect(() => {
    setIsTemplateMenuOpen(false)
  }, [activePlatform])

  return (
    <aside className="studio-panel ios-editor">
      <div className="ios-screen-title">
        <h2>Edit Cards</h2>
        <span className="ios-screen-badge">{readyCardCount} ready</span>
      </div>

      <section className="ios-photo-card">
        <div className="ios-photo-upload-shell">
          {store.photoDataUrl ? (
            <img
              src={store.photoDataUrl}
              alt="Profile photo"
              style={{
                objectPosition: `${store.photoPositionX}% ${store.photoPositionY}%`,
                transform: `scale(${store.photoScale})`,
                transformOrigin: `${store.photoPositionX}% ${store.photoPositionY}%`,
              }}
            />
          ) : (
            <label className="ios-photo-upload">
              <div className="ios-photo-empty">
                <span>Add photo</span>
                <small>Tap to upload</small>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => onPhotoUpload(event.target.files?.[0] ?? null)}
              />
            </label>
          )}
        </div>

        {store.photoDataUrl ? (
          <div className="ios-photo-actions">
            <label className="ios-photo-action ios-photo-action-primary">
              <span>Change photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => onPhotoUpload(event.target.files?.[0] ?? null)}
              />
            </label>

            <button
              className={`ios-photo-action ${isPhotoToolsOpen ? 'active' : ''}`}
              onClick={() => setIsPhotoToolsOpen((current) => !current)}
              type="button"
            >
              {isPhotoToolsOpen ? 'Hide framing' : 'Adjust framing'}
            </button>
          </div>
        ) : null}

        {store.photoDataUrl ? (
          <div className={`ios-photo-tools ${isPhotoToolsOpen ? 'open' : ''}`}>
            <div className="ios-photo-controls">
              <label className="ios-slider-field">
                <span>Zoom</span>
                <input
                  type="range"
                  min="1"
                  max="2.4"
                  step="0.02"
                  value={store.photoScale}
                  onChange={(event) =>
                    updateStore('photoScale', Number(event.target.value))
                  }
                />
              </label>

              <label className="ios-slider-field">
                <span>Left / Right</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={store.photoPositionX}
                  onChange={(event) =>
                    updateStore('photoPositionX', Number(event.target.value))
                  }
                />
              </label>

              <label className="ios-slider-field">
                <span>Up / Down</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={store.photoPositionY}
                  onChange={(event) =>
                    updateStore('photoPositionY', Number(event.target.value))
                  }
                />
              </label>

              <button
                className="ios-photo-reset"
                onClick={() => {
                  updateStore('photoScale', 1.08)
                  updateStore('photoPositionX', 50)
                  updateStore('photoPositionY', 32)
                }}
                type="button"
              >
                Reset framing
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="ios-group">
        <div className="ios-group-label">
          <SectionIcon glyph="ID" />
          <span>Identity</span>
        </div>
        <div className="ios-section">
          <label className="field ios-field">
            <span>Name</span>
            <input
              value={store.profileName}
              onChange={(event) => updateStore('profileName', event.target.value)}
              placeholder="Your full name"
            />
          </label>

          <label className="field ios-field">
            <span>Role</span>
            <input
              value={store.role}
              onChange={(event) => updateStore('role', event.target.value)}
              placeholder="Founder, designer, developer..."
            />
          </label>

          <label className="field ios-field">
            <span>Company</span>
            <input
              value={store.company}
              onChange={(event) => updateStore('company', event.target.value)}
              placeholder="Your company or brand"
            />
          </label>

          <label className="field ios-field ios-field-multiline">
            <span>Bio</span>
            <textarea
              rows={3}
              value={store.bio}
              onChange={(event) => updateStore('bio', event.target.value)}
              placeholder="A short line people see across your cards"
            />
          </label>
        </div>
      </section>

      <section className="ios-group">
        <div className="ios-group-label">
          <SectionIcon glyph="@" />
          <span>Contact</span>
        </div>
        <div className="ios-section">
          <label className="field ios-field">
            <FieldLabel glyph="@" label="Email" />
            <input
              value={store.email}
              onChange={(event) => updateStore('email', event.target.value)}
              placeholder="you@email.com"
            />
          </label>

          <label className="field ios-field">
            <FieldLabel glyph="call" label="Phone" />
            <input
              value={store.phone}
              onChange={(event) => updateStore('phone', event.target.value)}
              placeholder="+1 (555) 123 - 4567"
            />
          </label>

          <label className="field ios-field">
            <FieldLabel glyph="web" label="Website" />
            <input
              value={store.website}
              onChange={(event) => updateStore('website', event.target.value)}
              placeholder="your-site.com"
            />
          </label>
        </div>
      </section>

      <section className="ios-group">
        <div className="ios-group-label">
          <SectionIcon glyph="Ed" />
          <span>Card details</span>
        </div>
        <div className="editor-card ios-card-editor">
          <div className="ios-template-picker">
            <div className="ios-template-picker-label">Choose card to edit</div>
            <button
              className={`ios-template-trigger ${isTemplateMenuOpen ? 'open' : ''}`}
              onClick={() => setIsTemplateMenuOpen((current) => !current)}
              type="button"
              aria-expanded={isTemplateMenuOpen}
              aria-controls="ios-template-list"
            >
              <span className="ios-template-trigger-main">
                <TemplateLogo platformId={activeTheme.id} className="ios-template-logo" />
                <span className="ios-template-trigger-copy">
                  <strong>{activeTheme.name}</strong>
                  <small>{isContactCard ? 'Contact QR card' : 'Social card template'}</small>
                </span>
              </span>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path
                  d="M5 7.5 10 12.5l5-5"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </button>

            <div
              id="ios-template-list"
              className={`ios-template-list ${isTemplateMenuOpen ? 'open' : ''}`}
              aria-label="Card templates"
            >
              {platformThemes.map((theme) => {
                const card = store.cards.find((item) => item.id === theme.id)
                const filled =
                  theme.id === 'contact'
                    ? Boolean(
                        store.profileName.trim() &&
                          (store.phone.trim() || store.email.trim() || store.website.trim()),
                      )
                    : Boolean(card?.url.trim())

                return (
                <button
                  key={theme.id}
                  className={theme.id === activePlatform ? 'active' : ''}
                  onClick={() => onSelectPlatform(theme.id)}
                  type="button"
                >
                  <TemplateLogo platformId={theme.id} className="ios-template-logo" />
                  <span>{theme.name}</span>
                  <small className={filled ? 'ready' : ''}>{filled ? 'Ready' : 'Draft'}</small>
                </button>
              )
            })}
            </div>
          </div>

          <div className="editor-title ios-editor-title ios-editor-title-compact">
            <div
              className="platform-chip"
              style={
                {
                  '--chip-accent': activeTheme.accent,
                } as CSSProperties
              }
            >
              <ChipLogo platformId={activeTheme.id} className="ios-platform-chip-logo" />
            </div>
            <div className="ios-editor-meta">
              <h3>{activeTheme.name}</h3>
              <span>{isContactCard ? 'Contact QR card' : 'Quick edit'}</span>
            </div>
            <div className="ios-editor-status">{isContactCard ? 'vCard' : 'Link'}</div>
          </div>

          {!isContactCard ? (
            <div className="ios-card-quick-actions">
              <button
                className={`ios-inline-toggle ${showOptionalFields ? 'active' : ''}`}
                onClick={() => setShowOptionalFields((current) => !current)}
                type="button"
              >
                {showOptionalFields ? 'Hide optional' : 'Show optional'}
              </button>
            </div>
          ) : null}

          <div className="ios-section">
            {isContactCard ? (
              <div className="field ios-field">
                <span>Source</span>
                <div className="ios-static-value">
                  Uses the email, phone, website, name, and bio fields above
                </div>
              </div>
            ) : (
              <>
                {showHandleField ? (
                  <label className="field ios-field">
                    <span>Handle</span>
                    <input
                      value={activeCard.handle}
                      onChange={(event) =>
                        updateCard(activePlatform, 'handle', event.target.value)
                      }
                      placeholder="@your-handle"
                    />
                  </label>
                ) : null}

                <label className="field ios-field">
                  <span>URL</span>
                  <input
                    value={activeCard.url}
                    onChange={(event) => updateCard(activePlatform, 'url', event.target.value)}
                    placeholder={activeTheme.placeholder}
                  />
                </label>
              </>
            )}

            {!isContactCard && showOptionalFields ? (
              <label className="field ios-field">
                <span>Tagline</span>
                <input
                  value={activeCard.tagline}
                  onChange={(event) =>
                    updateCard(activePlatform, 'tagline', event.target.value)
                  }
                  placeholder={activeTheme.tagline}
                />
              </label>
            ) : null}

            {isContactCard ? (
              <label className="field ios-field">
                <span>Tagline</span>
                <input
                  value={activeCard.tagline}
                  onChange={(event) =>
                    updateCard(activePlatform, 'tagline', event.target.value)
                  }
                  placeholder={activeTheme.tagline}
                />
              </label>
            ) : null}
          </div>
        </div>
      </section>
    </aside>
  )
})

const SectionIcon = memo(function SectionIcon({ glyph }: { glyph: string }) {
  return <span className="ios-section-icon">{glyph}</span>
})

const FieldLabel = memo(function FieldLabel({ glyph, label }: { glyph: string; label: string }) {
  return (
    <span className="ios-field-label">
      <span className="ios-field-glyph" aria-hidden="true">
        <FieldGlyph glyph={glyph} />
      </span>
      <span>{label}</span>
    </span>
  )
})

const FieldGlyph = memo(function FieldGlyph({ glyph }: { glyph: string }) {
  switch (glyph) {
    case '@':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M16.5 8.9a4.8 4.8 0 1 1-2.3 8.9c-1 .5-2.2.7-3.5.5A6.2 6.2 0 1 1 18 12v1.1c0 .8.4 1.2 1 1.2.8 0 1.5-.9 1.5-2.7A8.5 8.5 0 1 0 12 20.5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      )
    case 'call':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M7.8 5.8c.4-.4 1-.5 1.5-.2l1.8 1c.6.3.9 1 .7 1.6l-.6 1.9c.9 1.8 2.3 3.2 4.1 4.1l1.9-.6c.6-.2 1.3.1 1.6.7l1 1.8c.3.5.2 1.1-.2 1.5l-1.3 1.3c-.6.6-1.5.8-2.3.6A16.5 16.5 0 0 1 4.6 8.1c-.2-.8 0-1.7.6-2.3z"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      )
    case 'web':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M5 12h14M12 5c2 1.8 3.2 4.3 3.2 7S14 17.2 12 19c-2-1.8-3.2-4.3-3.2-7S10 6.8 12 5z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      )
    default:
      return <span>{glyph}</span>
  }
})

const TemplateLogo = memo(function TemplateLogo({
  className,
  platformId,
}: {
  className?: string
  platformId: PlatformId
}) {
  switch (platformId) {
    case 'linkedin':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" />
          <rect x="7.2" y="10" width="2.2" height="6.8" fill="#fff" />
          <circle cx="8.3" cy="7.6" r="1.3" fill="#fff" />
          <path
            d="M12 10h2.1v1c.4-.7 1.2-1.2 2.4-1.2 2.1 0 3.3 1.3 3.3 4v3h-2.2v-2.8c0-1.4-.4-2.1-1.5-2.1-1.2 0-1.8.8-1.8 2.4v2.5H12z"
            fill="#fff"
          />
        </svg>
      )
    case 'instagram':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor" />
          <rect x="7" y="7" width="10" height="10" rx="3.2" fill="none" stroke="#fff" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="2.6" fill="none" stroke="#fff" strokeWidth="1.7" />
          <circle cx="16.9" cy="7.4" r="1.1" fill="#fff" />
        </svg>
      )
    case 'facebook':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" />
          <path d="M13.3 8.1h2V5.2c-.4 0-.9-.1-1.6-.1-2.5 0-4.1 1.5-4.1 4.3v2H7v3.2h2.6V19h3.2v-4.4h2.6l.4-3.2h-3V9.7c0-1 .3-1.6 1.5-1.6z" fill="#fff" />
        </svg>
      )
    case 'tiktok':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" />
          <path d="M13 6.2v7.3a2.6 2.6 0 1 1-2.1-2.6V8.8a5.1 5.1 0 1 0 4.5 5V10c1 .7 2.2 1.1 3.6 1.1V8.5c-1.6 0-3-1-3.5-2.3z" fill="#fff" />
        </svg>
      )
    case 'github':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="12" fill="currentColor" />
          <path d="M12 7.1a4.9 4.9 0 0 0-1.6 9.5v-1.7c-2.1.5-2.5-.9-2.5-.9-.3-.8-.8-1-1-1.1-.8-.5.1-.5.1-.5.8.1 1.3.9 1.3.9.8 1.2 2 1 2.5.8.1-.6.3-1 .6-1.2-1.7-.2-3.6-.8-3.6-3.8 0-.8.3-1.5.8-2-.1-.2-.3-1 .1-2 0 0 .7-.2 2.2.8a7.6 7.6 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1 .2 1.8.1 2 .5.5.8 1.2.8 2 0 3-1.8 3.6-3.6 3.8.3.3.6.8.6 1.6v2.3A4.9 4.9 0 0 0 12 7.1z" fill="#fff" />
        </svg>
      )
    case 'website':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" />
          <circle cx="12" cy="12" r="5.2" fill="none" stroke="#fff" strokeWidth="1.5" />
          <path d="M6.8 12h10.4M12 6.8c1.5 1.4 2.4 3.2 2.4 5.2s-.9 3.8-2.4 5.2c-1.5-1.4-2.4-3.2-2.4-5.2s.9-3.8 2.4-5.2z" fill="none" stroke="#fff" strokeWidth="1.3" />
        </svg>
      )
    case 'contact':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" />
          <circle cx="12" cy="9" r="2.8" fill="#fff" />
          <path
            d="M7.3 17.2c.8-2.1 2.5-3.2 4.7-3.2s3.9 1.1 4.7 3.2"
            fill="none"
            stroke="#fff"
            strokeLinecap="round"
            strokeWidth="1.6"
          />
        </svg>
      )
    default:
      return null
  }
})

const ChipLogo = memo(function ChipLogo({
  className,
  platformId,
}: {
  className?: string
  platformId: PlatformId
}) {
  switch (platformId) {
    case 'linkedin':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5.4" y="9.5" width="2.5" height="8.2" fill="currentColor" />
          <circle cx="6.65" cy="6.7" r="1.5" fill="currentColor" />
          <path
            d="M11.2 9.5h2.5v1.2c.5-.8 1.4-1.5 3-1.5 2.6 0 4.1 1.7 4.1 4.8v3.7h-2.7v-3.4c0-1.7-.5-2.6-1.9-2.6-1.5 0-2.3 1-2.3 3v3h-2.7z"
            fill="currentColor"
          />
        </svg>
      )
    case 'instagram':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5" y="5" width="14" height="14" rx="4.2" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="16.8" cy="7.4" r="1.2" fill="currentColor" />
        </svg>
      )
    case 'facebook':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13.7 7.7h2.3V4.3c-.5-.1-1.1-.1-1.9-.1-3 0-4.9 1.8-4.9 5v2.4H6v3.1h3.2v5.1h3.4v-5.1h2.9l.4-3.1h-3.3V9.5c0-1.1.4-1.8 1.8-1.8z" fill="currentColor" />
        </svg>
      )
    case 'tiktok':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13.2 4.5v8.3a3 3 0 1 1-2.5-3V7.5a5.8 5.8 0 1 0 5.2 5.8V9c1.1.8 2.5 1.2 4.1 1.2V7.3c-1.8 0-3.5-1.1-4.1-2.8z" fill="currentColor" />
        </svg>
      )
    case 'github':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4.7a7.3 7.3 0 0 0-2.3 14.2v-2.2c-3 .7-3.5-1.2-3.5-1.2-.4-1-1.1-1.3-1.4-1.5-1-.6.1-.6.1-.6 1.2.1 1.8 1.2 1.8 1.2 1 1.6 2.7 1.2 3.4 1 .1-.7.4-1.3.8-1.6-2.4-.3-5-1.2-5-5.2 0-1.1.4-2 1.1-2.8-.1-.3-.4-1.4.1-2.8 0 0 1-.3 3 .9a10.4 10.4 0 0 1 5.5 0c2-1.3 3-.9 3-.9.6 1.4.2 2.5.1 2.8.7.8 1.1 1.7 1.1 2.8 0 4-2.6 4.9-5 5.2.4.4.8 1.1.8 2.2v3.2A7.3 7.3 0 0 0 12 4.7z" fill="currentColor" />
        </svg>
      )
    case 'website':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M5.8 12h12.4M12 5.8c1.8 1.7 2.9 3.8 2.9 6.2s-1.1 4.5-2.9 6.2c-1.8-1.7-2.9-3.8-2.9-6.2s1.1-4.5 2.9-6.2z" fill="none" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      )
    case 'contact':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8.5" r="3" fill="currentColor" />
          <path
            d="M6.8 18c.9-2.2 2.8-3.5 5.2-3.5s4.3 1.3 5.2 3.5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
          />
        </svg>
      )
    default:
      return null
  }
})
