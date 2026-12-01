'use client'

import { useEffect } from 'react'
import { hit } from '@/lib/hits'

/** Counts the visit, the price list and clicks on the download links (lib/hits.ts). */
export function Hits() {
  useEffect(() => {
    hit('visit')
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a')
      if (a && /Minutama-Setup\.exe/i.test(a.href)) hit('download')
    }
    document.addEventListener('click', onClick)
    const el = document.getElementById('pricing')
    let seen: IntersectionObserver | undefined
    if (el && 'IntersectionObserver' in window) {
      seen = new IntersectionObserver((x) => {
        if (x.some((i) => i.isIntersecting)) {
          hit('pricing')
          seen?.disconnect()
        }
      })
      seen.observe(el)
    }
    return () => {
      document.removeEventListener('click', onClick)
      seen?.disconnect()
    }
  }, [])
  return null
}
