export type PlatformId =
  | 'linkedin'
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'github'
  | 'website'
  | 'contact'

export type PlatformCard = {
  id: PlatformId
  label: string
  handle: string
  url: string
  tagline: string
  showInWallet: boolean
}

export type CardStore = {
  profileName: string
  role: string
  company: string
  bio: string
  email: string
  phone: string
  website: string
  photoDataUrl: string
  photoPositionX: number
  photoPositionY: number
  photoScale: number
  cards: PlatformCard[]
}

export type AppearanceMode = 'light' | 'dark' | 'auto'

export type PlatformTheme = {
  id: PlatformId
  name: string
  icon: string
  placeholder: string
  accent: string
  glow: string
  surface: string
  qrLabel: string
  tagline: string
}

export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}
