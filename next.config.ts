import type { NextConfig } from 'next';

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';

// Cabeceras de seguridad para todas las páginas
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  `connect-src 'self' ${supabase} https://challenges.cloudflare.com`,
  "frame-src 'self' https://challenges.cloudflare.com",   // 'self': el PDF se imprime desde un marco oculto
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  // en producción todo viaja cifrado: si algo pide http, el navegador lo sube a https
  ...(process.env.NODE_ENV === 'production' ? ['upgrade-insecure-requests'] : []),
].join('; ');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // unzipper trae un cargador opcional de S3 que no usamos: se deja al runtime de Node
  serverExternalPackages: ['@electric-sql/pglite', 'postgres', 'pdfjs-dist', 'unzipper'],
  // el RUT en PDF viaja en la acción del servidor (máximo 5 MB; se valida también en el servidor)
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(), payment=()' },
          // ninguna otra página puede abrir esta ni leer sus recursos
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
        ],
      },
      // el PDF de una venta es lo único que Folio abre dentro de sí mismo (para imprimir); ningún otro sitio puede enmarcarlo
      { source: '/app/ventas/:id/pdf', headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'self'" }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      // lo que está dentro de la cuenta (documentos, reportes, descargas) nunca se guarda en cachés del navegador ni de intermediarios
      ...['/app/:path*', '/admin/:path*', '/api/:path*'].map((source) => ({ source, headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0' }, { key: 'Pragma', value: 'no-cache' }] })),
    ];
  },
};

export default nextConfig;
