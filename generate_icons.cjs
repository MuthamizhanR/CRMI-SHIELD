const fs = require('fs');
const svg192 = `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192"><rect width="192" height="192" fill="#0d9488"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="48" font-family="sans-serif" fill="white">CRMI</text></svg>`;
const svg512 = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#0d9488"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="128" font-family="sans-serif" fill="white">CRMI</text></svg>`;

fs.writeFileSync('public/pwa-192x192.svg', svg192);
fs.writeFileSync('public/pwa-512x512.svg', svg512);
fs.writeFileSync('public/favicon.ico', 'dummy');
fs.writeFileSync('public/apple-touch-icon.png', 'dummy');
fs.writeFileSync('public/mask-icon.svg', svg192);

let config = fs.readFileSync('vite.config.ts', 'utf8');
config = config.replace(/pwa-192x192\.png/g, 'pwa-192x192.svg').replace(/pwa-512x512\.png/g, 'pwa-512x512.svg').replace(/image\/png/g, 'image/svg+xml');
fs.writeFileSync('vite.config.ts', config);
