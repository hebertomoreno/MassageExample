import type { NextConfig } from 'next'
import path from 'node:path'

const nextConfig: NextConfig = {
  transpilePackages: ['@massage/shared'],
  turbopack: { root: path.resolve(import.meta.dirname, '../..') },
  // Tina's admin is a static SPA built into public/admin.
  async rewrites() {
    return [{ source: '/admin', destination: '/admin/index.html' }]
  },
}

export default nextConfig
