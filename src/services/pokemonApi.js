const API = "https://pokeapi.co/api/v2";
const INDEX_KEY = "pokebuilder:pokemon-index:v1";
const INDEX_TTL = 1000 * 60 * 60 * 24;

export async function fetchPokemonIndex(force = false) {
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(INDEX_KEY) || "null");
      if (cached?.savedAt && Date.now() - cached.savedAt < INDEX_TTL && Array.isArray(cached.items)) return cached.items;
    } catch { /* ignore invalid cache */ }
  }
  const response = await fetch(`${API}/pokemon?limit=20000&offset=0`);
  if (!response.ok) throw new Error("PokéAPI could not provide the Pokémon list. Please try again.");
  const data = await response.json();
  const items = data.results.map((item) => {
    const id = Number(item.url.match(/\/pokemon\/(\d+)\/?$/)?.[1]);
    return { id, name: item.name, url: item.url };
  }).filter((item) => Number.isFinite(item.id)).sort((a, b) => a.id - b.id);
  try { localStorage.setItem(INDEX_KEY, JSON.stringify({ savedAt: Date.now(), items })); } catch { /* storage may be full */ }
  return items;
}

const detailCache = new Map();
const speciesCache = new Map();
const typeCache = new Map();

// Queue detail lookups so rapid scrolling/searching never floods PokéAPI.
const MAX_DETAIL_REQUESTS = 4;
let activeDetailRequests = 0;
const detailQueue = [];
function runDetailRequest(task) {
  return new Promise((resolve, reject) => {
    detailQueue.push({ task, resolve, reject });
    drainDetailQueue();
  });
}
function drainDetailQueue() {
  while (activeDetailRequests < MAX_DETAIL_REQUESTS && detailQueue.length) {
    const job = detailQueue.shift();
    activeDetailRequests += 1;
    Promise.resolve().then(job.task).then(job.resolve, job.reject).finally(() => {
      activeDetailRequests -= 1;
      drainDetailQueue();
    });
  }
}

export async function fetchTypePokemon(typeName) {
  if (typeCache.has(typeName)) return typeCache.get(typeName);
  const response = await fetch(`${API}/type/${encodeURIComponent(typeName)}`);
  if (!response.ok) throw new Error("Could not load Pokémon for this type.");
  const data = await response.json();
  const ids = new Set(data.pokemon.map(({ pokemon }) => Number(pokemon.url.match(/\/pokemon\/(\d+)\/?$/)?.[1])).filter(Number.isFinite));
  typeCache.set(typeName, ids);
  return ids;
}

export function fetchPokemonDetail(idOrName) {
  const key = String(idOrName).toLowerCase();
  if (detailCache.has(key)) return detailCache.get(key);
  const request = runDetailRequest(() => fetch(`${API}/pokemon/${encodeURIComponent(key)}`)
    .then((response) => { if (!response.ok) throw new Error("Could not load Pokémon details."); return response.json(); }))
    .catch((error) => { detailCache.delete(key); throw error; });
  detailCache.set(key, request);
  return request;
}

export async function fetchSpecies(url) {
  if (!url) return null;
  if (speciesCache.has(url)) return speciesCache.get(url);
  const response = await fetch(url);
  if (!response.ok) return null;
  const data = await response.json();
  speciesCache.set(url, data);
  return data;
}

export function pokemonImage(item, official = false) {
  const id = item?.id;
  if (!id) return "";
  if (official) return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

export function displayName(name = "") {
  return name.split("-").map((part) => part ? part[0].toUpperCase() + part.slice(1) : "").join(" ");
}
export function generationNumber(generationName = "") {
  const match = generationName.match(/generation-([ivx]+)/i);
  if (!match) return null;
  const roman = match[1].toLowerCase();
  const values = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9 };
  return values[roman] || null;
}