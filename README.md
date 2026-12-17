# CampusBite — Campus Canteen Ordering PWA
A front-end academic prototype. Menu, cart quantity updates, total calculation, locally saved orders, and offline access after the first successful load are implemented.
Orders are NOT sent to a real canteen; no payment or server is included.

## Run locally
1. Extract the ZIP.
2. Open a terminal inside this directory.
3. Run `python -m http.server 8000` (or `py -m http.server 8000` on Windows).
4. Open http://localhost:8000 in Chrome or Edge.
5. Add menu items, open Cart, and select Save order. Open Orders to see history.
6. For offline testing, first load online and wait for the service worker to register. In DevTools > Application > Service Workers, confirm it is active. Use DevTools Network > Offline; reload and verify menu and saved orders still work.
7. When offered by a supporting browser, use Install app or the browser's install command.

Do not open index.html directly from file:// when testing service workers. HTTPS or localhost is required.

## Automated logic test (optional)
With Node.js installed, run `node test_logic.cjs` from this directory. This checks application logic and mocked service-worker behavior; it does not replace browser installation or offline reload testing.
