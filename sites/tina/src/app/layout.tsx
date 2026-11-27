import type { ReactNode } from 'react'
import '@massage/shared/styles/index'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
