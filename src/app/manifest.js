// Web app manifest: lets Chrome install Bank Track to the home screen
// with its own icon and open it full-screen like an app.
export default function manifest() {
  return {
    name: 'Bank Track',
    short_name: 'Bank Track',
    description: 'Track separate account balances within your shared bank account',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f9fafb',
    theme_color: '#2563eb',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
