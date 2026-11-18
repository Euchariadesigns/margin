// Metro (the bundler) settings. Only needed for the web version of Margin:
// the web build of SQLite (where notes are saved) is a .wasm file, and
// browsers only let it run with the two "cross-origin" headers below.
// ("require-corp" rather than "credentialless": Safari on iPhone only
// understands require-corp. Margin loads nothing from other websites, so
// it's safe.) The same headers are set for hosting in app.json.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('wasm');
// The website's fonts are small .woff2 copies (assets/fonts/web).
config.resolver.assetExts.push('woff2');

config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  return middleware(req, res, next);
};

module.exports = config;
