import { useEffect, useState } from 'react'
import * as THREE from 'three'

/** Resolved once per URL: the loaded texture, or `null` once we know it 404s. */
const cache = new Map<string, THREE.Texture | null>()
const loader = new THREE.TextureLoader()

/**
 * User-supplied images aren't guaranteed to be square. Since these textures
 * always land on a circular crop, a non-square source would otherwise stretch
 * unevenly — this centers a square "cover" crop (same idea as CSS
 * `object-fit: cover`) so the image always looks proportional, whatever its
 * original aspect ratio.
 */
function applyCoverCrop(texture: THREE.Texture): void {
  const { width, height } = texture.image as { width: number; height: number }
  if (!width || !height || width === height) return

  const size = Math.min(width, height)
  const repeatX = size / width
  const repeatY = size / height
  texture.repeat.set(repeatX, repeatY)
  texture.offset.set((1 - repeatX) / 2, (1 - repeatY) / 2)
  texture.needsUpdate = true
}

/**
 * Loads an optional user-supplied image (e.g. `public/assets/pacman.png`).
 * Returns `null` while loading and if the file is missing — callers should
 * fall back to a built-in shape in that case, never throw or block rendering.
 */
export function useOptionalTexture(url: string): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(cache.get(url) ?? null)

  useEffect(() => {
    const cached = cache.get(url)
    if (cached !== undefined) {
      setTexture(cached)
      return
    }

    let cancelled = false
    loader.load(
      url,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace
        applyCoverCrop(loaded)
        cache.set(url, loaded)
        if (!cancelled) setTexture(loaded)
      },
      undefined,
      () => {
        cache.set(url, null)
        if (!cancelled) setTexture(null)
      },
    )
    return () => {
      cancelled = true
    }
  }, [url])

  return texture
}
