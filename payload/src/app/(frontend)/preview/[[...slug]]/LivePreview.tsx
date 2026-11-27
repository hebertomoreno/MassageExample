'use client'

import { useEffect, useState } from 'react'
import { isLivePreviewEvent, mergeData, ready } from '@payloadcms/live-preview'
import { SitePage } from '@massage/shared/components/layout'
import type { Page, Setting } from '@/payload-types'
import { toSharedPage, toSharedSettings } from '@/lib/toShared'

/**
 * Re-renders the page as the editor types. The admin iframe posts form state for
 * whichever document is open (a page or the settings global); we merge it into the
 * matching side so both page edits and theme edits preview live.
 */
export function LivePreview({
  initialPage,
  initialSettings,
}: {
  initialPage: Page
  initialSettings: Setting
}) {
  const [page, setPage] = useState(initialPage)
  const [settings, setSettings] = useState(initialSettings)

  useEffect(() => {
    // The admin and this preview are the same app, so the admin's origin is our own origin.
    const serverURL = window.location.origin
    const onMessage = async (event: MessageEvent) => {
      if (!isLivePreviewEvent(event, serverURL)) return
      const isSettings = event.data?.globalSlug === 'settings'
      const merged = await mergeData<any>({
        depth: 2,
        incomingData: event.data.data,
        initialData: isSettings ? initialSettings : initialPage,
        serverURL,
        collectionSlug: event.data.collectionSlug,
        globalSlug: event.data.globalSlug,
      })
      if (isSettings) setSettings(merged as Setting)
      else setPage(merged as Page)
    }
    window.addEventListener('message', onMessage)
    ready({ serverURL })
    return () => window.removeEventListener('message', onMessage)
  }, [initialPage, initialSettings])

  return <SitePage page={toSharedPage(page)} settings={toSharedSettings(settings)} />
}
