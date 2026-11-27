import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },
  experimental: {
    // 404 común (app/global-not-found.tsx): hay varios layouts raíz (uno por idioma y el Studio)
    globalNotFound: true,
  },
}

export default nextConfig
