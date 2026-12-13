import { useEffect, useState } from "react";
import { displayName } from "../services/pokemonApi";

function imageCandidates(id, preferOfficial) {
  const base = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";
  const artwork = `${base}/other/official-artwork/${id}.png`;
  const home = `${base}/other/home/${id}.png`;
  const sprite = `${base}/${id}.png`;
  const dream = `${base}/other/dream-world/${id}.svg`;
  return [...new Set(preferOfficial ? [artwork, home, sprite, dream] : [sprite, artwork, home, dream])];
}

export default function PokemonImage({ pokemon, official = false, className = "", loading = "lazy" }) {
  const id = pokemon?.id;
  const candidates = id ? imageCandidates(id, official) : [];
  const [attempt, setAttempt] = useState(0);
  useEffect(() => setAttempt(0), [id, official]);
  if (!candidates.length || attempt >= candidates.length) {
    return <span className={`pokemon-image-empty ${className}`} role="img" aria-label={`${displayName(pokemon?.name || "Pokémon")} image unavailable`}>✦</span>;
  }
  return <img
    className={className}
    src={candidates[attempt]}
    alt={pokemon?.name || "Pokémon"}
    loading={loading}
    onError={() => setAttempt((current) => current + 1)}
  />;
}
