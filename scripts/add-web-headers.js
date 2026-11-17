/**
 * Run after `expo export --platform web` (see `npm run deploy:web`).
 *
 * Saving notes on the web needs two "cross-origin" headers. Expo's hosting
 * reads them from dist/_expo/.routes.json, but Expo only writes that file
 * for "static" builds, and Margin uses a "single" build (static rendering
 * leaves the page blank). So this script writes it, using the headers set
 * on the expo-router plugin in app.json.
 */
const fs = require('fs');
const path = require('path');

const app = require('../app.json');
const router = app.expo.plugins.find((p) => Array.isArray(p) && p[0] === 'expo-router');
const headers = router?.[1]?.headers;
if (!headers) throw new Error('No headers on the expo-router plugin in app.json');

const file = path.join(process.cwd(), 'dist', '_expo', '.routes.json');
if (!fs.existsSync(path.dirname(file))) throw new Error('Run `expo export --platform web` first');
fs.writeFileSync(file, JSON.stringify({ headers, redirects: [] }, null, 2));
console.log('Wrote', path.relative(process.cwd(), file));
