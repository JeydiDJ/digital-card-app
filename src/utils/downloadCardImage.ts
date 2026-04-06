const EXPORT_SCALE = 3
const SVG_NS = 'http://www.w3.org/2000/svg'

function sanitizeFileSegment(value: string) {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'card'
  )
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.click()

  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 0)
}

function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Unable to generate exported card image.'))
        return
      }

      resolve(blob)
    }, 'image/png')
  })
}

function copyComputedStyles(source: Element, target: Element) {
  const sourceStyles = window.getComputedStyle(source)
  const targetStyle = (target as HTMLElement).style

  for (const property of sourceStyles) {
    targetStyle.setProperty(
      property,
      sourceStyles.getPropertyValue(property),
      sourceStyles.getPropertyPriority(property),
    )
  }

  if (source instanceof HTMLImageElement && target instanceof HTMLImageElement) {
    target.src = source.currentSrc || source.src
    target.alt = source.alt
  }

  if (source instanceof SVGElement && target instanceof SVGElement) {
    target.setAttribute('xmlns', SVG_NS)
  }

  const sourceChildren = Array.from(source.children)
  const targetChildren = Array.from(target.children)

  sourceChildren.forEach((sourceChild, index) => {
    const targetChild = targetChildren[index]

    if (targetChild) {
      copyComputedStyles(sourceChild, targetChild)
    }
  })
}

function buildSvgDataUrl(element: HTMLElement) {
  const clone = element.cloneNode(true) as HTMLElement

  copyComputedStyles(element, clone)
  clone.style.margin = '0'
  clone.style.transform = 'none'

  const width = element.offsetWidth
  const height = element.offsetHeight
  const serialized = new XMLSerializer().serializeToString(clone)
  const svg = `
    <svg xmlns="${SVG_NS}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <foreignObject width="100%" height="100%">
        ${serialized}
      </foreignObject>
    </svg>
  `

  return {
    height,
    url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    width,
  }
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.decoding = 'sync'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Unable to load image asset for export.'))
    image.src = src
  })
}

export async function downloadCardImage(options: {
  element: HTMLElement
  platformName: string
  profileName: string
}) {
  const { element, platformName, profileName } = options

  if ('fonts' in document) {
    await document.fonts.ready
  }

  const { height, url, width } = buildSvgDataUrl(element)
  const image = await loadImage(url)
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Canvas export is not available in this browser.')
  }

  canvas.width = Math.round(width * EXPORT_SCALE)
  canvas.height = Math.round(height * EXPORT_SCALE)
  context.scale(EXPORT_SCALE, EXPORT_SCALE)
  context.drawImage(image, 0, 0, width, height)

  const blob = await canvasToBlob(canvas)

  downloadBlob(
    blob,
    `${sanitizeFileSegment(profileName)}-${sanitizeFileSegment(platformName)}-card.png`,
  )
}
