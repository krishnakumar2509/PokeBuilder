# PokéBuilder

A React + Vite Pokémon explorer and team builder. Explore Pokémon and forms through PokéAPI, create multiple teams (up to six members), check type overlap, and persist everything in your browser.

## Requirements
- Node.js 20.19+ (Node.js 22 LTS recommended)
- npm
- Internet connection (PokéAPI and Pokémon artwork are loaded remotely)

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Features
- Search by Pokémon name, form name, or Pokédex number
- Generation filter (based on the Pokémon species generation)
- Type filter, sorting and client-side pagination
- Pokémon detail dialog with types, abilities, dimensions and base stats
- Multiple named teams, each with up to six members
- Build a team as a draft, then press **Save team** (returns to My Teams); you're warned before leaving with unsaved changes
- **View** button on every saved team opens a large popup (close with ✕, Close, Esc or by clicking outside)
- Add/remove members, rename, duplicate and delete teams
- Type-overlap checker (warn or block when enabled)
- Team analysis: type distribution, weaknesses and base-stat total
- Favourites stored locally
- Export/import teams as JSON
- LocalStorage persistence

## Data and forms
Pokémon records are loaded from the public PokéAPI endpoint `/pokemon?limit=20000`. This includes ordinary Pokémon and many distinct form records exposed by the API. Forms are not all separate species, and form naming/availability follows PokéAPI. The generation selector currently uses National Pokédex ID ranges for the nine base-species generations; form records remain available under All generations and through search. The app intentionally does not bundle copyrighted Pokémon artwork; it loads artwork/sprites from PokéAPI's GitHub-hosted sprite repository and falls back to a PokéAPI sprite URL.

## Storage
Data is stored in browser LocalStorage under `pokebuilder:v1`. It stays in the same browser profile and device. Clearing browser storage removes local teams; use Export JSON for a backup. There is no account or cloud sync.

## Notes
PokéAPI is a community-maintained, free public API. Requests can occasionally be slow or rate-limited; the app caches the Pokémon index in LocalStorage and fetches detail records on demand.

## Deployment
The app uses client-side routing (`BrowserRouter`), so the host must serve `index.html` for every path or refreshing `/teams/<id>` returns a 404. Rewrites are included for both hosts: `vercel.json` (Vercel) and `public/_redirects` (Netlify). Build command `npm run build`, output directory `dist`.


## Recent improvements

- **Artwork fallbacks:** Pokémon images now try the preferred artwork/sprite first, then alternate PokéAPI sprite locations. If all sources fail, a small placeholder is shown instead of a broken image.
- **Expanded team analysis:** Team Builder and saved-team preview now show weaknesses, defensive resistances, immunities, and offensive type coverage. Offensive coverage is calculated from the Pokémon's own types (not their full move sets).
- **Gentler API loading:** Pokédex card details load when cards approach the viewport. Detail requests are cached and limited to four concurrent requests to avoid flooding PokéAPI during fast navigation.
