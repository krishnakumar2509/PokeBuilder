const STORAGE_KEY = "pokebuilder:v1";
const emptyState = { teams: [], favorites: [], uniqueTypesOnly: false };

export function loadAppState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!parsed || typeof parsed !== "object") return emptyState;
    return {
      teams: Array.isArray(parsed.teams) ? parsed.teams.filter((t) => t && typeof t.id === "string" && Array.isArray(t.pokemon)).map((t) => ({ ...t, name: typeof t.name === "string" ? t.name : "My Team", pokemon: [...new Set(t.pokemon.map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 6) })) : [],
      favorites: Array.isArray(parsed.favorites) ? [...new Set(parsed.favorites.map(Number).filter((n) => Number.isInteger(n) && n > 0))] : [],
      uniqueTypesOnly: Boolean(parsed.uniqueTypesOnly)
    };
  } catch { return emptyState; }
}
export function saveAppState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}
export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try { resolve(JSON.parse(reader.result)); } catch { reject(new Error("That file is not valid JSON.")); }
    };
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.readAsText(file);
  });
}