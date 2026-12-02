import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() { return [{source:'/learn',destination:'/course',permanent:false}]; },
  async rewrites() {
    const manifest = await import('./public/school/build-manifest.json');
    return {beforeFiles: [
      {source:'/practice-one',destination:'/practice-app/index.html'},
      {source:'/practice/:bot/:slug',destination:'/practice-app/index.html'},
    ].concat(manifest.routes.filter((route: string) => route !== 'course/').map((route: string) => ({source: '/' + route.replace(/\/$/, ''), destination: '/school/' + route + 'index.html'}))).concat([{source:'/assets/:path*',destination:'/school/assets/:path*'}]), afterFiles: [], fallback: []};
  },
  async headers() {
    const headers = [
      {key:'Cache-Control',value:'no-store'},
      {key:'X-Robots-Tag',value:'noindex, nofollow'},
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Referrer-Policy',value:'no-referrer'},
      {key:'Content-Security-Policy',value:"default-src 'self'; script-src 'self' https://telegram.org; style-src 'self'; media-src 'self' https:; img-src 'self' data: https:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors https://web.telegram.org https://*.telegram.org"},
    ];
    return ['/practice-one','/practice/:bot/:slug','/practice-app/:path*'].map(source=>({source,headers}));
  },
  // Оптимізація для production
  reactStrictMode: true,
  
  // Оптимізація зображень
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  
  // Compression
  compress: true,
  
  // Trailing slash
  trailingSlash: false,
  
  // Powering by header
  poweredByHeader: false,
};

export default nextConfig;

