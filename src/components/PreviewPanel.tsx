import { QRCodeSVG } from 'qrcode.react'
import {
  memo,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'
import { platformThemes } from '../data/platformThemes'
import type { CardStore, PlatformId } from '../types/cards'
import { downloadCardImage } from '../utils/downloadCardImage'
import {
  getCardMetaPrimary,
  getCardQrValue,
  getCardPhotoPositionY,
  getInitials,
  isCardReady,
  normalizeLink,
} from '../utils/cardHelpers'

type PreviewPanelProps = {
  activePlatform: PlatformId
  cards: CardStore['cards']
  onFullscreenChange?: (isFullscreen: boolean) => void
  onSelectPlatform: (platformId: PlatformId) => void
  onToggleCardVisibility: (platformId: PlatformId, showInWallet: boolean) => void
  store: CardStore
}

type MorphPhase = 'opening' | 'open' | 'closing'

type MorphState = {
  originRect: {
    height: number
    left: number
    top: number
    width: number
  }
  phase: MorphPhase
}

export function PreviewPanel({
  activePlatform,
  cards,
  onFullscreenChange,
  onSelectPlatform,
  onToggleCardVisibility,
  store,
}: PreviewPanelProps) {
  const [morphState, setMorphState] = useState<MorphState | null>(null)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isVisibilityOpen, setIsVisibilityOpen] = useState(false)
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const previewCardRefs = useRef<Record<string, HTMLElement | null>>({})
  const fullscreenCardRef = useRef<HTMLElement | null>(null)
  const railRef = useRef<HTMLDivElement | null>(null)
  const closeTimeoutRef = useRef<number | null>(null)
  const activeCard = cards.find((card) => card.id === activePlatform) ?? cards[0]
  const activeTheme =
    platformThemes.find((theme) => theme.id === activePlatform) ??
    platformThemes[0]
  const activeIndex = cards.findIndex((card) => card.id === activePlatform)
  const isFullscreen = morphState !== null
  const railWidth = railRef.current?.offsetWidth ?? 1
  const dragProgress = Math.max(-1, Math.min(1, dragOffset / Math.max(railWidth * 0.72, 1)))

  useEffect(() => {
    onFullscreenChange?.(isFullscreen)

    return () => {
      onFullscreenChange?.(false)
    }
  }, [isFullscreen, onFullscreenChange])

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        window.clearTimeout(closeTimeoutRef.current)
      }
    }
  }, [])

  const selectByOffset = (offset: number) => {
    if (!cards.length) {
      return false
    }

    const nextIndex = activeIndex + offset

    if (nextIndex < 0 || nextIndex >= cards.length) {
      return false
    }

    onSelectPlatform(cards[nextIndex].id)
    return true
  }

  const handleTouchEnd = (x: number, y: number) => {
    if (!touchStart) {
      return
    }

    const deltaX = x - touchStart.x
    const deltaY = y - touchStart.y
    const horizontalIntent = Math.abs(deltaX) > Math.abs(deltaY)

    setTouchStart(null)
    setIsDragging(false)

    if (!horizontalIntent || Math.abs(deltaX) < 48) {
      setDragOffset(0)
      return
    }

    if (deltaX < 0) {
      const moved = selectByOffset(1)

      if (!moved) {
        setDragOffset(0)
      }

      setDragOffset(0)
      return
    }

    const moved = selectByOffset(-1)

    if (!moved) {
      setDragOffset(0)
    }

    setDragOffset(0)
  }

  const handleTouchMove = (x: number, y: number) => {
    if (!touchStart || !cards.length) {
      return
    }

    const deltaX = x - touchStart.x
    const deltaY = y - touchStart.y

    if (Math.abs(deltaX) <= Math.abs(deltaY)) {
      return
    }

    const railWidth = railRef.current?.offsetWidth ?? window.innerWidth
    const maxOffset = railWidth * 0.9

    setIsDragging(true)
    setDragOffset(Math.max(-maxOffset, Math.min(maxOffset, deltaX)))
  }

  const getCardRect = (platformId: PlatformId) => {
    const element = previewCardRefs.current[platformId]

    if (!element) {
      return null
    }

    const rect = element.getBoundingClientRect()

    return {
      height: rect.height,
      left: rect.left,
      top: rect.top,
      width: rect.width,
    }
  }

  const openFullscreen = (platformId: PlatformId) => {
    const rect = getCardRect(platformId)

    setMorphState({
      originRect:
        rect ?? {
          height: window.innerHeight,
          left: 0,
          top: 0,
          width: window.innerWidth,
        },
      phase: rect ? 'opening' : 'open',
    })

    if (!rect) {
      return
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setMorphState((current) =>
          current
            ? {
                ...current,
                phase: 'open',
              }
            : current,
        )
      })
    })
  }

  const closeFullscreen = () => {
    const rect = getCardRect(activePlatform)

    setMorphState((current) =>
      current
        ? {
            originRect: rect ?? current.originRect,
            phase: 'closing',
          }
        : current,
    )

    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current)
    }

    closeTimeoutRef.current = window.setTimeout(() => {
      setMorphState(null)
      closeTimeoutRef.current = null
    }, 280)
  }

  const handleDownloadCard = async () => {
    if (isDownloading) {
      return
    }

    setIsDownloading(true)

    try {
      const exportElement = fullscreenCardRef.current?.querySelector('.card-frame')

      if (!exportElement || !(exportElement instanceof HTMLElement)) {
        throw new Error('Expanded card is not available for export.')
      }

      await downloadCardImage({
        element: exportElement,
        platformName: activeTheme.name,
        profileName: store.profileName || 'personal',
      })
    } catch (error) {
      console.error('Unable to download card image.', error)
    } finally {
      setIsDownloading(false)
    }
  }

  const fullscreenStyle =
    morphState !== null
      ? ({
          '--morph-scale-x': String(morphState.originRect.width / window.innerWidth),
          '--morph-scale-y': String(morphState.originRect.height / window.innerHeight),
          '--morph-start-x': `${morphState.originRect.left}px`,
          '--morph-start-y': `${morphState.originRect.top}px`,
          '--card-accent': activeTheme.accent,
          '--card-glow': activeTheme.glow,
        } as CSSProperties)
      : undefined

  return (
    <section className="preview-panel">
      <div className="wallet-header">
        <div>
          <h2>Wallet</h2>
        </div>
        <div className="wallet-count">
          {cards.filter((card) => isCardReady(card, store)).length}
        </div>
      </div>

      <div className="wallet-visibility">
        <div className="wallet-visibility-header">
          <button
            className={`wallet-visibility-trigger ${isVisibilityOpen ? 'open' : ''}`}
            onClick={() => setIsVisibilityOpen((current) => !current)}
            type="button"
            aria-expanded={isVisibilityOpen}
            aria-controls="wallet-visibility-list"
          >
            <span>Visible cards</span>
            <strong>{store.cards.filter((card) => card.showInWallet).length}</strong>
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
        </div>

        <div
          id="wallet-visibility-list"
          className={`wallet-visibility-list ${isVisibilityOpen ? 'open' : ''}`}
          aria-label="Visible wallet cards"
        >
          {store.cards.map((card) => {
            const theme = platformThemes.find((item) => item.id === card.id)!
            const isVisible = card.showInWallet

            return (
              <button
                key={card.id}
                className={`wallet-visibility-chip ${isVisible ? 'active' : ''}`}
                onClick={() => onToggleCardVisibility(card.id, !isVisible)}
                type="button"
                aria-pressed={isVisible}
              >
                <SocialLogo platformId={card.id} className="social-logo visibility-logo" />
                <span>{theme.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="wallet-stage">
        {cards.length ? (
          <div
            className={`wallet-rail ${isDragging ? 'dragging' : ''}`}
            ref={railRef}
            aria-label="Slideable card wallet"
            onTouchEnd={(event) => {
              const touch = event.changedTouches[0]
              handleTouchEnd(touch.clientX, touch.clientY)
            }}
            onTouchMove={(event) => {
              const touch = event.touches[0]
              handleTouchMove(touch.clientX, touch.clientY)
            }}
            onTouchStart={(event) => {
              const touch = event.touches[0]

              setTouchStart({ x: touch.clientX, y: touch.clientY })
              setDragOffset(0)
              setIsDragging(false)
            }}
          >
            {cards.map((card, cardIndex) => {
              const theme = platformThemes.find((item) => item.id === card.id)!
              const offset = cardIndex - activeIndex
              const isActive = offset === 0
              const isVisible = Math.abs(offset) < 3
              const dragAmount = Math.abs(dragProgress)
              let translatePercent = offset * 72
              let translatePixels = 0
              let translateYRem = isActive ? -1.45 : -0.5
              let scale = isActive ? 1 : 0.9
              let opacity = isVisible ? (isActive ? 1 : 0.52) : 0

              if (isDragging) {
                if (dragProgress < 0) {
                  if (offset === 0) {
                    translatePixels = dragOffset
                    translateYRem = -1.45 + Math.abs(dragProgress) * 0.35
                    scale = 1 - Math.abs(dragProgress) * 0.08
                    opacity = 1 - dragAmount * 0.45
                  } else if (offset === 1) {
                    translatePercent = 72 - Math.abs(dragProgress) * 72
                    translateYRem = -0.5 - Math.abs(dragProgress) * 0.95
                    scale = 0.9 + Math.abs(dragProgress) * 0.1
                    opacity = 0.52 + dragAmount * 0.48
                  } else if (offset === -1) {
                    translatePercent = -72 - Math.abs(dragProgress) * 10
                    scale = 0.9 - Math.abs(dragProgress) * 0.03
                    opacity = Math.max(0.18, 0.52 - dragAmount * 0.24)
                  }
                }

                if (dragProgress > 0) {
                  if (offset === 0) {
                    translatePixels = dragOffset
                    translateYRem = -1.45 + Math.abs(dragProgress) * 0.35
                    scale = 1 - Math.abs(dragProgress) * 0.08
                    opacity = 1 - dragAmount * 0.45
                  } else if (offset === -1) {
                    translatePercent = -72 + Math.abs(dragProgress) * 72
                    translateYRem = -0.5 - Math.abs(dragProgress) * 0.95
                    scale = 0.9 + Math.abs(dragProgress) * 0.1
                    opacity = 0.52 + dragAmount * 0.48
                  } else if (offset === 1) {
                    translatePercent = 72 + Math.abs(dragProgress) * 10
                    scale = 0.9 - Math.abs(dragProgress) * 0.03
                    opacity = Math.max(0.18, 0.52 - dragAmount * 0.24)
                  }
                }
              }

              const slotTransform = `translateX(calc(${translatePercent}% + ${translatePixels}px)) translateY(${translateYRem}rem) scale(${scale})`

              return (
                <div
                  key={card.id}
                  className={`wallet-slide ${isActive ? 'active' : ''}`}
                  style={
                    {
                      '--slot-duration': isDragging ? '0ms' : '220ms',
                      '--slot-opacity': opacity,
                      '--slot-transform': slotTransform,
                      '--slot-z': 20 - Math.abs(offset),
                    } as CSSProperties
                  }
                  onClick={() => {
                    if (isActive) {
                      openFullscreen(card.id)
                      return
                    }

                    onSelectPlatform(card.id)
                  }}
                >
                  <article
                    className={`wallet-card ${isActive ? 'active' : ''}`}
                    data-platform={card.id}
                    ref={(element) => {
                      previewCardRefs.current[card.id] = element
                    }}
                    style={
                      {
                        '--card-accent': theme.accent,
                        '--card-glow': theme.glow,
                        '--card-surface': theme.surface,
                      } as CSSProperties
                    }
                  >
                    <BusinessCard card={card} store={store} />
                  </article>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="wallet-empty-state">
            <strong>No cards visible</strong>
            <p>Open the filter above and choose at least one card to show here.</p>
          </div>
        )}
      </div>

      {isFullscreen && activeCard && typeof document !== 'undefined'
        ? createPortal(
            <div
              className={`fullscreen-card-overlay ${morphState?.phase === 'open' ? 'visible' : ''}`}
              onClick={closeFullscreen}
              role="presentation"
            >
              <div
                className="fullscreen-card-shell"
                data-phase={morphState?.phase}
                onClick={(event) => event.stopPropagation()}
              >
                <div className="fullscreen-actions">
                  <button
                    className="fullscreen-close"
                    onClick={closeFullscreen}
                    type="button"
                    aria-label="Close full screen card"
                  >
                    Done
                  </button>
                </div>

                <article
                  className="wallet-card fullscreen"
                  data-platform={activeCard.id}
                  ref={fullscreenCardRef}
                  style={fullscreenStyle}
                >
                  <BusinessCard card={activeCard} store={store} />

                  <button
                    className="fullscreen-download-icon"
                    onClick={handleDownloadCard}
                    type="button"
                    disabled={isDownloading}
                    aria-label="Download card as an image"
                    title={isDownloading ? 'Exporting image' : 'Download card image'}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M12 4v9m0 0 3.5-3.5M12 13 8.5 9.5M6 16.5v1a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-1"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                      />
                    </svg>
                  </button>
                </article>
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  )
}

type BusinessCardProps = {
  card: CardStore['cards'][number]
  store: CardStore
}

const BusinessCard = memo(function BusinessCard({ card, store }: BusinessCardProps) {
  const theme = platformThemes.find((item) => item.id === card.id)!
  const qrValue = getCardQrValue(card, store)
  const isContactCard = card.id === 'contact'
  const cardMetaPrimary = getCardMetaPrimary(card, store).trim()
  const cardUrl = isContactCard ? store.website.trim() : card.url.trim()
  const cardTagline = card.tagline.trim()
  const cardPhotoPositionY = getCardPhotoPositionY(store.photoPositionY)
  const photoStyle = {
    objectPosition: `${store.photoPositionX}% ${cardPhotoPositionY}%`,
    transform: `scale(${store.photoScale})`,
    transformOrigin: `${store.photoPositionX}% ${cardPhotoPositionY}%`,
  } as CSSProperties

  return (
    <div className={`card-frame platform-${card.id}`}>
      <div className="card-photo">
        {store.photoDataUrl ? (
          <img src={store.photoDataUrl} alt={store.profileName} style={photoStyle} />
        ) : (
          <div className="photo-fallback">{getInitials(store.profileName)}</div>
        )}
      </div>

      <div className="card-wave" />

      <div className="card-panel">
        <div className="card-badge">
          <SocialLogo platformId={card.id} className="social-logo badge-logo" />
          <span className="card-badge-label">{theme.name}</span>
        </div>
        {store.profileName.trim() ? <h3>{store.profileName}</h3> : null}
        {store.role.trim() ? <p className="card-role">{store.role}</p> : null}
        {store.company.trim() ? <p className="card-company">{store.company}</p> : null}
      </div>

      <div className="card-body">
        {store.bio.trim() ? <p className="card-bio">{store.bio}</p> : null}

        <div className="card-meta">
          {cardMetaPrimary ? <span>{cardMetaPrimary}</span> : null}
          <span>{isContactCard ? 'vCard' : theme.name}</span>
        </div>

        <div className="card-bottom">
          <div className="card-link-group">
            <div className="footer-brand">
              <SocialLogo platformId={card.id} className="social-logo footer-logo" />
              <span>{theme.name}</span>
            </div>
            {isContactCard ? (
              <>
                {store.phone.trim() ? <a href={`tel:${store.phone}`}>{store.phone}</a> : null}
                {store.email.trim() ? <a href={`mailto:${store.email}`}>{store.email}</a> : null}
              </>
            ) : cardUrl ? (
              <a href={normalizeLink(cardUrl)} target="_blank" rel="noreferrer">
                {cardUrl}
              </a>
            ) : null}
            {cardTagline ? <small>{cardTagline}</small> : null}
          </div>

          <div className="qr-shell">
            {qrValue ? (
              <QRCodeSVG
                value={qrValue}
                size={88}
                bgColor="#ffffff"
                fgColor="#111111"
                includeMargin
              />
            ) : (
              <div className="qr-placeholder">QR</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})

type SocialLogoProps = {
  className?: string
  platformId: PlatformId
}

const SocialLogo = memo(function SocialLogo({ className = '', platformId }: SocialLogoProps) {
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
