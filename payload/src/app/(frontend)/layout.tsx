import type { ReactNode } from 'react'
import '@massage/shared/styles/index'

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
