import { useEffect, useMemo, useState } from 'react'
import { defaultStore, platformThemes, STORAGE_KEY } from '../data/platformThemes'
import type {
  AppearanceMode,
  CardStore,
  InstallPromptEvent,
  PlatformCard,
  PlatformId,
} from '../types/cards'
import { getVisibleWalletCards, mergeStoredCardData } from '../utils/cardHelpers'

const APPEARANCE_KEY = 'jc-card-studio-appearance'
const DEFAULT_WALLET_PLATFORM_KEY = 'jc-card-studio-default-wallet-platform'

export function useCardStudio() {
  const [store, setStore] = useState<CardStore>(defaultStore)
  const [defaultWalletPlatform, setDefaultWalletPlatform] = useState<PlatformId>(() => {
    const saved = window.localStorage.getItem(DEFAULT_WALLET_PLATFORM_KEY)
    return platformThemes.some((theme) => theme.id === saved) ? (saved as PlatformId) : 'linkedin'
  })
  const [activePlatform, setActivePlatform] = useState<PlatformId>(defaultWalletPlatform)
  const [appearance, setAppearance] = useState<AppearanceMode>(() => {
    const saved = window.localStorage.getItem(APPEARANCE_KEY)
    return saved === 'light' || saved === 'dark' || saved === 'auto' ? saved : 'light'
  })
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  )
  const [isInstalled, setIsInstalled] = useState(false)
  const [isOnline, setIsOnline] = useState(() => navigator.onLine)

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)

    if (!saved) {
      return
    }

    try {
      const parsed = JSON.parse(saved) as Partial<CardStore>
      setStore(mergeStoredCardData(parsed))
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  }, [store])

  useEffect(() => {
    window.localStorage.setItem(APPEARANCE_KEY, appearance)
  }, [appearance])

  useEffect(() => {
    window.localStorage.setItem(DEFAULT_WALLET_PLATFORM_KEY, defaultWalletPlatform)
  }, [defaultWalletPlatform])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const applyAppearance = () => {
      const resolvedAppearance =
        appearance === 'auto'
          ? (mediaQuery.matches ? 'dark' : 'light')
          : appearance

      document.documentElement.dataset.theme = resolvedAppearance
      document.documentElement.style.colorScheme = resolvedAppearance
    }

    applyAppearance()

    if (appearance !== 'auto') {
      return
    }

    const handleChange = () => {
      applyAppearance()
    }

    mediaQuery.addEventListener('change', handleChange)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [appearance])

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }

    const handleInstalled = () => {
      setIsInstalled(true)
      setInstallPrompt(null)
    }

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    setIsInstalled(window.matchMedia('(display-mode: standalone)').matches)

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleInstalled)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt,
      )
      window.removeEventListener('appinstalled', handleInstalled)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const activeTheme = useMemo(
    () => platformThemes.find((theme) => theme.id === activePlatform)!,
    [activePlatform],
  )

  const activeCard = useMemo(
    () => store.cards.find((card) => card.id === activePlatform)!,
    [activePlatform, store.cards],
  )

  const visibleWalletCards = useMemo(
    () => getVisibleWalletCards(store.cards),
    [store.cards],
  )

  const readyCards = useMemo(
    () => store.cards.filter((card) => card.url.trim()),
    [store.cards],
  )

  const updateStore = <K extends keyof CardStore>(key: K, value: CardStore[K]) =>
    setStore((current) => ({ ...current, [key]: value }))

  const updateCard = (
    platformId: PlatformId,
    field: keyof PlatformCard,
    value: string,
  ) => {
    setStore((current) => ({
      ...current,
      cards: current.cards.map((card) =>
        card.id === platformId ? { ...card, [field]: value } : card,
      ),
    }))
  }

  const setCardVisibility = (platformId: PlatformId, showInWallet: boolean) => {
    setStore((current) => ({
      ...current,
      cards: current.cards.map((card) =>
        card.id === platformId ? { ...card, showInWallet } : card,
      ),
    }))
  }

  useEffect(() => {
    const isActiveVisible = visibleWalletCards.some((card) => card.id === activePlatform)
    const defaultVisible = visibleWalletCards.find((card) => card.id === defaultWalletPlatform)

    if (!isActiveVisible && defaultVisible) {
      setActivePlatform(defaultVisible.id)
      return
    }

    if (!isActiveVisible && visibleWalletCards[0]) {
      setActivePlatform(visibleWalletCards[0].id)
    }
  }, [activePlatform, defaultWalletPlatform, visibleWalletCards])

  const handlePhotoUpload = (file: File | null) => {
    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const photoDataUrl = reader.result

        setStore((current) => ({
          ...current,
          photoDataUrl,
          photoPositionX: 50,
          photoPositionY: 32,
          photoScale: 1.08,
        }))
      }
    }
    reader.readAsDataURL(file)
  }

  const resetAllCards = () => {
    setStore(defaultStore)
    setDefaultWalletPlatform('linkedin')
    setActivePlatform('linkedin')
    window.localStorage.removeItem(STORAGE_KEY)
  }

  const clearPhoto = () => {
    setStore((current) => ({
      ...current,
      photoDataUrl: '',
      photoPositionX: 50,
      photoPositionY: 32,
      photoScale: 1.08,
    }))
  }

  const exportBackup = () => {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      appearance,
      defaultWalletPlatform,
      store,
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'jonathan-cards-backup.json'
    link.click()

    window.setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 0)
  }

  const importBackup = (file: File | null) => {
    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return
      }

      try {
        const parsed = JSON.parse(reader.result) as {
          appearance?: AppearanceMode
          defaultWalletPlatform?: PlatformId
          store?: Partial<CardStore>
        }
        const nextStore = mergeStoredCardData(parsed.store ?? {})
        const nextDefaultPlatform =
          parsed.defaultWalletPlatform && platformThemes.some((theme) => theme.id === parsed.defaultWalletPlatform)
            ? parsed.defaultWalletPlatform
            : 'linkedin'

        setStore(nextStore)
        setAppearance(
          parsed.appearance === 'light' || parsed.appearance === 'dark' || parsed.appearance === 'auto'
            ? parsed.appearance
            : 'light',
        )
        setDefaultWalletPlatform(nextDefaultPlatform)

        const visibleCards = getVisibleWalletCards(nextStore.cards)
        const nextActivePlatform =
          visibleCards.find((card) => card.id === nextDefaultPlatform)?.id ??
          visibleCards[0]?.id ??
          nextDefaultPlatform

        setActivePlatform(nextActivePlatform)
      } catch {
        window.alert('That backup file could not be imported.')
      }
    }

    reader.readAsText(file)
  }

  const installApp = async () => {
    if (!installPrompt) {
      return
    }

    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  return {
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
    readyCards,
    resetAllCards,
    setAppearance,
    setCardVisibility,
    setActivePlatform,
    setDefaultWalletPlatform,
    store,
    updateCard,
    updateStore,
    visibleWalletCards,
  }
}
