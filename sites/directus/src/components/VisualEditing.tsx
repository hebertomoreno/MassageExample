'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { apply } from '@directus/visual-editing'

/** Connects the page to Directus' Visual Editor (only rendered in preview mode). */
export function VisualEditing({ directusUrl }: { directusUrl: string }) {
  const router = useRouter()
  useEffect(() => {
    let cleanup: (() => void) | undefined
    apply({ directusUrl, onSaved: () => router.refresh() }).then((editor) => {
      cleanup = editor?.remove
    })
    return () => cleanup?.()
  }, [directusUrl, router])
  return null
}
