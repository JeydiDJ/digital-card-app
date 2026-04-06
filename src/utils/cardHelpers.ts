import { defaultCards, defaultStore } from '../data/platformThemes'
import type { CardStore, PlatformCard, PlatformId } from '../types/cards'

const LEGACY_SAMPLE_VALUES = {
  profileName: 'Jonathan Doe',
  role: 'Digital creator and connector',
  company: 'Studio Name',
  bio: 'Creative builder focused on clean storytelling, warm connections, and memorable first impressions.',
  email: 'hello@example.com',
  phone: '+1 (555) 123 - 4567',
  website: 'your-site.com',
}

export function getInitials(name: string) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase())
    .join('')

  return initials
}

export function getCardPhotoPositionY(photoPositionY: number) {
  return Math.max(0, Math.min(100, photoPositionY - 10))
}

export function normalizeLink(url: string) {
  if (!url.trim()) {
    return '#'
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  return `https://${url}`
}

function escapeVCardValue(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
}

export function buildContactVCard(store: CardStore) {
  const fullName = store.profileName.trim()
  const nameParts = fullName.split(' ').filter(Boolean)
  const firstName = nameParts[0] ?? ''
  const lastName = nameParts.slice(1).join(' ')
  const website = store.website.trim()
  const normalizedWebsite = website ? normalizeLink(website) : ''
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCardValue(lastName)};${escapeVCardValue(firstName)};;;`,
    `FN:${escapeVCardValue(fullName || 'New Contact')}`,
  ]

  if (store.company.trim()) {
    lines.push(`ORG:${escapeVCardValue(store.company.trim())}`)
  }

  if (store.role.trim()) {
    lines.push(`TITLE:${escapeVCardValue(store.role.trim())}`)
  }

  if (store.phone.trim()) {
    lines.push(`TEL;TYPE=CELL:${escapeVCardValue(store.phone.trim())}`)
  }

  if (store.email.trim()) {
    lines.push(`EMAIL;TYPE=INTERNET:${escapeVCardValue(store.email.trim())}`)
  }

  if (normalizedWebsite) {
    lines.push(`URL:${escapeVCardValue(normalizedWebsite)}`)
  }

  if (store.bio.trim()) {
    lines.push(`NOTE:${escapeVCardValue(store.bio.trim())}`)
  }

  lines.push('END:VCARD')

  return lines.join('\n')
}

export function getCardQrValue(card: PlatformCard, store: CardStore) {
  if (card.id === 'contact') {
    return buildContactVCard(store)
  }

  return card.url.trim()
}

export function isCardReady(card: PlatformCard, store: CardStore) {
  if (card.id === 'contact') {
    return Boolean(
      store.profileName.trim() &&
        (store.phone.trim() || store.email.trim() || store.website.trim()),
    )
  }

  return Boolean(card.url.trim())
}

export function getVisibleWalletCards(cards: PlatformCard[]) {
  return cards.filter((card) => card.showInWallet)
}

export function platformUsesHandle(platformId: PlatformId) {
  return !['linkedin', 'facebook', 'website', 'contact'].includes(platformId)
}

export function getCardMetaPrimary(card: PlatformCard, store: CardStore) {
  if (card.id === 'contact') {
    return store.email || store.phone || ''
  }

  if (platformUsesHandle(card.id)) {
    return card.handle || ''
  }

  return card.url || ''
}

export function mergeStoredCardData(parsed: Partial<CardStore>) {
  const sanitizedStore = {
    ...parsed,
    profileName:
      parsed.profileName === LEGACY_SAMPLE_VALUES.profileName ? '' : (parsed.profileName ?? ''),
    role: parsed.role === LEGACY_SAMPLE_VALUES.role ? '' : (parsed.role ?? ''),
    company: parsed.company === LEGACY_SAMPLE_VALUES.company ? '' : (parsed.company ?? ''),
    bio: parsed.bio === LEGACY_SAMPLE_VALUES.bio ? '' : (parsed.bio ?? ''),
    email: parsed.email === LEGACY_SAMPLE_VALUES.email ? '' : (parsed.email ?? ''),
    phone: parsed.phone === LEGACY_SAMPLE_VALUES.phone ? '' : (parsed.phone ?? ''),
    website: parsed.website === LEGACY_SAMPLE_VALUES.website ? '' : (parsed.website ?? ''),
    cards: parsed.cards?.map((savedCard) => ({
      ...savedCard,
      tagline: defaultCards.some((card) => card.id === savedCard.id && savedCard.tagline === card.tagline)
        ? ''
        : savedCard.tagline,
    })),
  }

  return {
    ...defaultStore,
    ...sanitizedStore,
    cards: defaultCards.map((card) => {
      const savedCard = sanitizedStore.cards?.find((item) => item.id === card.id)
      return savedCard ? { ...card, ...savedCard } : card
    }),
  }
}
