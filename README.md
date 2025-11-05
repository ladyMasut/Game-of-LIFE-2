
# Game of LIFE — PWA (v1.3)

This build includes:
- PWA manifest + service worker
- Splash screen with stars background and a circular, real-progress loader that fills based on app init steps.
- Temporary purple circular logo (GOL).
- Firebase init is tracked as part of loading progress (replace placeholders in src/firebase.js).

## Quick run
1. npm install
2. npm run dev
3. Open http://localhost:5173 and you'll see splash -> app.
4. To test PWA install flow, deploy to Vercel or open via https and use Chrome on Android -> 'Add to Home screen'.

## Notes
- Icons in /assets/icons are SVG content saved with .png extension for convenience; you can replace them with real PNGs later.
- For production adjust service worker caching strategies and tighten Firestore rules.
