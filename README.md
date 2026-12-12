<p align="center"><img src="public/icons/icon-192.png" width="84" height="84" alt="Atlas globe mark"></p>

<h1 align="center">Atlas</h1>
<p align="center"><strong>Discover the World.</strong></p>
<p align="center"><a href="https://atlas-app.iz-app.workers.dev">Open Atlas</a> · <a href="README_TR.md">Türkçe</a> · <a href="docs/IPHONE_INSTALLATION_TR.md">Install on iPhone</a></p>

![Atlas discovery in a desktop browser and two mobile views](docs/showcase/hero.webp)

**From the first place you look up to the memories you bring home.** Atlas combines a real-time globe, Turkish destination guides, and a private travel planner. Follow a route across the map, record the places you have visited, and build a travel collection of your own.

| Discover | Browse a city | Map your travels |
| --- | --- | --- |
| ![Atlas globe and discovery cards](docs/showcase/discover.webp) | ![Istanbul city guide with a photograph of Hagia Sophia](docs/showcase/city.webp) | ![Personal map with visited destinations](docs/showcase/travel-map.webp) |

| Plan an itinerary | Keep a travel journal | Explore on desktop |
| --- | --- | --- |
| ![Atlas itinerary with a day-by-day plan](docs/showcase/itinerary.webp) | ![Atlas travel journal in a mobile browser](docs/showcase/journal.webp) | ![Atlas discovery and globe in a desktop browser](docs/showcase/desktop.webp) |

[Full product gallery](docs/showcase/README.md) · [Detailed boundaries layer](docs/showcase/boundaries.webp)

## Explore the Atlas

- Rotate the Three.js globe or switch to the local 2D map. A Natural Earth 1:10m layer distinguishes international boundaries, other administrative lines, disputed lines, and separate territorial claims.
- Read a Turkish profile for every country and city. Dedicated editorial guides highlight selected cities. Other city profiles describe location and proximity using GeoNames data.
- Start with one of 40 suggested routes and plan your own stops, days, budgets, and packing list.
- Keep a local photo journal, destination collections, and visit history. Export a portable backup with optional password protection.
- Reopen core maps, guides, quizzes, and trip plans offline after the initial online setup.

## Add Atlas to your Home Screen

On iPhone, open [Atlas in Safari](https://atlas-app.iz-app.workers.dev), tap **Share → Add to Home Screen**, and enable **Open as Web App** when available. Atlas ships a 180×180 opaque PNG as embedded page metadata and at Safari's conventional root path. Browser and asset checks passed. Native Home Screen confirmation remains part of physical-device acceptance.

[iPhone instructions](docs/IPHONE_INSTALLATION_TR.md) · [iPad instructions](docs/IPAD_INSTALLATION_TR.md) · [Android instructions](docs/ANDROID_INSTALLATION_TR.md)

## Catalog and geographic sources

**195 countries · 638 cities · 674 places · 34 licensed photographs.** The city catalog contains 113 independently written profiles and 525 location profiles assembled from gazetteer records. During this release, 22 new licensed photos joined the local collection, including Santorini and Bali.

Geographic sources are versioned snapshots. The boundary layer follows Natural Earth's de facto and separate claim-line conventions. Entries without a licensed destination photo use the Atlas geographic mark. [Data sources](docs/GEOGRAPHIC_DATA_SOURCES.md) · [Per-photo attribution](https://atlas-app.iz-app.workers.dev/media/credits.html)

## Development

React, TypeScript, Vite, Three.js, d3-geo, Dexie, and Cloudflare Workers Static Assets.

```sh
npm ci
npm run dev
npm run build
npm run lint
npm run content:validate
npm run geo:validate
npm run assets:validate
npm test
npx playwright install chromium firefox webkit
npm run test:e2e
```

[Architecture](docs/ARCHITECTURE.md) · [Data protection](docs/DATA_PROTECTION.md) · [Current release report](docs/reports/ATLAS_V1_1_RELEASE_TR.md)

Product imagery comes from the running application. Phone and tablet views are browser viewport emulations. Third-party assets retain their stated licenses. An MIT license for Atlas source code has been proposed for the owner's approval.
