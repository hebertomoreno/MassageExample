import type { NextConfig } from 'next'
import path from 'node:path'

const nextConfig: NextConfig = {
  transpilePackages: ['@massage/shared'],
  turbopack: { root: path.resolve(import.meta.dirname, '../..') },
}

export default nextConfig
