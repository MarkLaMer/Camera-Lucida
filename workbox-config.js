module.exports = {
  globDirectory: 'dist/',
  globPatterns: ['**/*.{html,js,css,json,png,ico,svg,webp,woff,woff2,ttf,wasm}'],
  globIgnores: ['sw.js'],
  swDest: 'dist/sw.js',
  maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: true,
  inlineWorkboxRuntime: true,
  navigateFallback: '/index.html',
  ignoreURLParametersMatching: [/^utm_/, /^fbclid$/],
  mode: 'production',
};
