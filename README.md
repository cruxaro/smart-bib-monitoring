# Smart BiB Monitoring

Smart BiB Monitoring is a browser-based demo for tracking bag-in-box (BiB) beverage syrup inventory across university dining locations.

Open the [signed-out BevSense demo](https://bevsense.netlify.app/) to explore the seeded inventory.

## Local setup

Use Node.js 24 and npm. From the project directory, install the locked dependencies and start the development server.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite and select a dining location. The demo runs without environment variables, API keys, or a backend.

## Stack

- React and TypeScript with Vite
- Tailwind CSS, Framer Motion, and React Icons
- React Router for navigation and Zustand for browser-local state
- Oxlint for linting and Node’s built-in test runner for calculation tests

## Features

- Location-specific dashboards, rack views, and BiB details show fill levels, weight readings, and stock status.
- Configurable stock thresholds drive alerts and recommendations. The replacement wizard resets the slot to full and logs the replacement.
- Reports show estimated syrup usage, cost, depletion, sensor health, and recent replacements.
- Simulation settings control depletion speed and sensor disturbances. Presentation mode stages low and critical inventory.

## Verification

```sh
npm run lint
npm run type-check
npm test
npm run build
```

Run `npm run preview` after building to serve the production bundle locally. Vite writes the build to `dist/`. The existing Vercel rewrite serves client-side routes.

## Known limitations

- The app uses seeded inventory and simulated sensor readings. It has no hardware connection, backend, accounts, or cross-device sync.
- Usage estimates apply a demo factor of 12% to the syrup depleted from each current box. Cost and depletion forecasts use fixed assumptions and do not track measured daily consumption.
- Inventory and settings live in browser storage. Each location keeps up to 50 recent replacements. The demo reset clears inventory, warnings, and replacement history for the active location and restores global settings.
