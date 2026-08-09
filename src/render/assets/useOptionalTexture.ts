import { useEffect, useState } from 'react'
import * as THREE from 'three'

/** Resolved once per URL: the loaded texture, or `null` once we know it 404s. */
const cache = new Map<string, THREE.Texture | null>()
const loader = new THREE.TextureLoader()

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
