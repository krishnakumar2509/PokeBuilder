import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { displayName, fetchPokemonDetail, fetchSpecies, generationNumber } from "../services/pokemonApi";
import PokemonImage from "./PokemonImage";
export default function PokemonModal({ pokemon, onClose }) {
  const [detail, setDetail] = useState(null), [generation, setGeneration] = useState(null), [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    fetchPokemonDetail(pokemon.id).then(async (data) => {
      if (!alive) return; setDetail(data);
      const species = await fetchSpecies(data.species?.url);
      if (alive && species) setGeneration(generationNumber(species.generation?.name));
    }).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [pokemon.id]);
  useEffect(() => { const key = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="pokemon-modal">
    <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><X/></button>
    <div className="modal-hero"><span className="dex-id">#{String(pokemon.id).padStart(4,"0")}</span><PokemonImage pokemon={pokemon} official className="modal-pokemon-image" loading="eager" /><h2>{displayName(pokemon.name)}</h2><p>{generation ? `Generation ${generation}` : "Pokémon profile"}</p></div>
    {error && <p className="error-text">{error}</p>}
    {!detail ? (error ? null : <p className="loading-text">Loading Pokémon details…</p>) : <>
      <div className="type-row centered">{detail.types.map(({type}) => <i key={type.name} className={`type-pill ${type.name}`}>{type.name}</i>)}</div>
      <div className="measure-grid"><div><small>Height</small><b>{(detail.height/10).toFixed(1)} m</b></div><div><small>Weight</small><b>{(detail.weight/10).toFixed(1)} kg</b></div><div><small>Abilities</small><b>{detail.abilities.map(a=>displayName(a.ability.name)).join(", ")}</b></div></div>
      <h3 className="section-heading">Base stats</h3>
      <div className="stats-list">{detail.stats.map((s) => <div className="stat-line" key={s.stat.name}><span>{displayName(s.stat.name)}</span><div className="stat-track"><i style={{width:`${Math.min(100,s.base_stat/255*100)}%`}}/></div><b>{s.base_stat}</b></div>)}</div>
    </>}
  </section></div>;
}