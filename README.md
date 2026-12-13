[PokeBuilder-README.md](https://github.com/user-attachments/files/36290927/PokeBuilder-README.md)
# PokéBuilder — Build Your Pokémon Team

<p align="center">
  <strong>Discover Pokémon. Create teams. Build your dream lineup.</strong>
  <br />
  <a href="https://pokebuilder-485q.netlify.app/">Live Demo</a> ·
  <a href="https://github.com/krishnakumar2509/PokeBuilder">GitHub Repository</a>
</p>

PokéBuilder is a React-based Pokédex and Pokémon team-building application. Explore Pokémon across generations, discover regional forms, save favourites, and create multiple teams with type-based analysis.

## Live Demo

**Try PokéBuilder:** https://pokebuilder-485q.netlify.app/

**Source Code:** https://github.com/krishnakumar2509/PokeBuilder

## Screenshots

### Pokédex
Browse Pokémon records, search by name or Pokédex number, and filter by generation and type.

<img width="1917" height="1021" alt="Screenshot 2026-12-13 225819" src="https://github.com/user-attachments/assets/c2915419-39f7-47c2-9541-8369bd32cd0f" />


### My Teams
Create and manage multiple teams, each with up to six Pokémon.

<img width="1917" height="1020" alt="Screenshot 2026-12-13 225748" src="https://github.com/user-attachments/assets/d3a47a2e-4225-4681-9510-cb0cd2d80d16" />



### Team Preview
View the Pokémon in a team together with their types and base-stat totals.

<img width="1917" height="1020" alt="Screenshot 2026-12-13 225730" src="https://github.com/user-attachments/assets/7ee91d32-b638-48a2-87ac-ead98521e111" />



### Favourites
Keep a shortlist of favourite Pokémon and add them to teams.

<img width="1917" height="1017" alt="Screenshot 2026-12-13 225804" src="https://github.com/user-attachments/assets/6a288be1-5107-41bc-8990-018ef0c68d0c" />

## Features

- **Pokédex:** Explore Pokémon records from Generations 1–9, including available alternate and regional forms.
- **Search:** Find Pokémon by name or Pokédex number.
- **Filters and sorting:** Narrow the Pokédex by generation and type, and change the sort order.
- **Multiple teams:** Create, rename, duplicate, and delete teams.
- **Six-member lineups:** Build teams with up to six Pokémon.
- **Team analysis:** Review type weaknesses, defensive resistances, immunities, and offensive type coverage.
- **Favourites:** Save Pokémon for quick access and add them to teams.
- **Image fallbacks:** Try alternate image sources when a preferred Pokémon image is unavailable.
- **Import and export:** Back up and restore team data using JSON.
- **Local persistence:** Teams and favourites are saved in browser LocalStorage.
- **Responsive interface:** Use the application on desktop and mobile-sized screens.

## Tech Stack

- React
- Vite
- JavaScript
- React Router
- CSS
- Lucide React
- PokéAPI

## Getting Started

### Prerequisites

- Node.js (LTS version recommended)
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/krishnakumar2509/PokeBuilder.git
   ```

2. Move into the project directory:

   ```bash
   cd PokeBuilder
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL shown in your terminal (usually `http://localhost:5173`).

### Production Build

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Data and Storage

Pokémon information is retrieved from [PokéAPI](https://pokeapi.co/). The app stores team and favourite data in the browser's LocalStorage. This means saved data is browser- and device-specific; it does not automatically synchronize between devices.

## Deployment

PokéBuilder is deployed on Netlify:

**https://pokebuilder-485q.netlify.app/**

The project is connected to GitHub for continuous deployment. New commits pushed to the configured production branch can trigger a new deployment.

## Future Improvements

- Optional account-based cloud synchronization.
- More detailed move-level battle analysis.
- Additional team-building recommendations.

## Acknowledgements

- Pokémon data provided by [PokéAPI](https://pokeapi.co/).
- Pokémon and related names are the property of their respective owners. This is a fan-made, non-commercial project and is not affiliated with or endorsed by Nintendo, Game Freak, or The Pokémon Company.

---

<p align="center">
  Made with ❤️ using React
</p>
