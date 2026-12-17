const nextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: { unoptimized: true },
  poweredByHeader: false,
  trailingSlash: true,
}

if (process.env.NODE_ENV === 'development') {
  // GitHub Pages resuelve index.html en cada directorio. Next dev necesita la ruta explícita.
  nextConfig.rewrites = async () => ({
    fallback: [{ source: '/secciones/:slug/', destination: '/secciones/:slug/index.html' }],
  })
} else {
  nextConfig.output = 'export'
}

export default nextConfig
