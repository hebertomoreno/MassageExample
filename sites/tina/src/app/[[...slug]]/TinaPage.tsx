'use client'

import { useTina } from 'tinacms/dist/react'
import { SitePage } from '@massage/shared/components/layout'
import type { PageQuery, PageQueryVariables, SettingsQuery, SettingsQueryVariables } from '../../../tina/__generated__/types'
import { toSharedPage, toSharedSettings } from '@/lib/toShared'

type Result<D, V> = { query: string; variables: V; data: D }

/**
 * Client wrapper: outside the editor useTina just returns the data. Inside Tina's
 * admin iframe it streams form changes so the page updates as the editor types.
 */
export function TinaPage({ page, settings, slug }: { page: Result<PageQuery, PageQueryVariables>; settings: Result<SettingsQuery, SettingsQueryVariables>; slug: string }) {
  const { data: pageData } = useTina({ ...page, experimental___selectFormByFormId: () => page.data.page.id })
  const { data: settingsData } = useTina(settings)
  return <SitePage page={toSharedPage(pageData, slug)} settings={toSharedSettings(settingsData)} />
}
