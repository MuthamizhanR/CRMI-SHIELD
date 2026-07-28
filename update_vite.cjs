const fs = require('fs');
let config = fs.readFileSync('vite.config.ts', 'utf8');

if (!config.includes('VitePWA')) {
  config = "import { VitePWA } from 'vite-plugin-pwa';\n" + config;
  config = config.replace('plugins: [react(), tailwindcss()]', `plugins: [
      react(), 
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
        manifest: {
          name: 'CRMI SHIELD',
          short_name: 'CRMI',
          description: 'CRMI Shield - Intern Ticketing System',
          theme_color: '#ffffff',
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png'
            }
          ]
        }
      })
    ]`);
  fs.writeFileSync('vite.config.ts', config);
  console.log('Updated vite.config.ts');
}
