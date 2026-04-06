import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import appleTouchIconUrl from './assets/favicons/apple-touch-icon.png'
import favicon16Url from './assets/favicons/favicon-16x16.png'
import favicon32Url from './assets/favicons/favicon-32x32.png'
import faviconIcoUrl from './assets/favicons/favicon.ico'
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

document.title = 'Digi Card'
const savedAppearance = window.localStorage.getItem('jc-card-studio-appearance')
const bootAppearance =
  savedAppearance === 'dark' || savedAppearance === 'light'
    ? savedAppearance
    : 'light'

document.documentElement.dataset.theme = bootAppearance
document.documentElement.style.colorScheme = bootAppearance

function upsertHeadLink(
  selector: string,
  attributes: Record<string, string>,
) {
  const existing = document.head.querySelector<HTMLLinkElement>(selector)
  const link = existing ?? document.createElement('link')

  Object.entries(attributes).forEach(([key, value]) => {
    link.setAttribute(key, value)
  })

  if (!existing) {
    document.head.appendChild(link)
  }
}

upsertHeadLink("link[rel='icon'][sizes='32x32']", {
  rel: 'icon',
  type: 'image/png',
  sizes: '32x32',
  href: favicon32Url,
})

upsertHeadLink("link[rel='icon'][sizes='16x16']", {
  rel: 'icon',
  type: 'image/png',
  sizes: '16x16',
  href: favicon16Url,
})

upsertHeadLink("link[rel='shortcut icon']", {
  rel: 'shortcut icon',
  href: faviconIcoUrl,
})

upsertHeadLink("link[rel='apple-touch-icon']", {
  rel: 'apple-touch-icon',
  sizes: '180x180',
  href: appleTouchIconUrl,
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
