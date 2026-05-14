# Travel Places Tracker

A web app for discovering and saving tourist places. Search Wikipedia for places near a city or your current location, view details and photos, and build a personal wishlist that persists across sessions.

## Features

- **Search** by keyword + city or geolocation (10 km radius)
- **Place detail** — Wikipedia extract, photo gallery, and a link to the full article
- **Wishlist** — save and remove places; list survives page reloads via `localStorage`
- **Cache** — repeated searches for the same query are served from memory for 10 minutes, no extra API calls
- **Search state** — results and form inputs are preserved when navigating away and back

## Stack

- Angular 20 — standalone components, signals, OnPush change detection, lazy-loaded routes
- Tailwind CSS v4
- [Wikipedia Action API](https://www.mediawiki.org/wiki/API:Main_page) — text search and geosearch
- [Wikipedia REST API](https://www.mediawiki.org/wiki/API:REST_API) — page summaries and photo galleries
- No API key required

## Getting started

```bash
npm install
npm start
```

Open `http://localhost:4200`.

## Build

```bash
npm run build
```

Output goes to `dist/travel-tracker`.

## Project structure

```
src/app/
  core/
    models/         # Place, PlaceDetail, SearchLocation interfaces
    services/       # CacheService, WishlistService, PlacesApiService, SearchStateService
  features/
    search/         # Search form, PlaceListComponent, PlaceCardComponent
    place-detail/   # Detail view with photos
    wishlist/       # Saved places list
  shared/
    nav/            # Navigation bar with wishlist badge
    pipes/          # DistancePipe
```

## Known limitations

- **No ratings** — Wikipedia does not provide place ratings
- **No user tips/reviews** — Wikipedia article extracts are shown instead
- Geosearch keyword filtering is title-only; results depend on how Wikipedia articles are named