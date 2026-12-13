import { useEffect, useRef, useState } from "react";
import { Heart, Plus } from "lucide-react";
import { displayName, fetchPokemonDetail } from "../services/pokemonApi";
import PokemonImage from "./PokemonImage";
export default function PokemonCard({ pokemon, detail, favorite, onFavorite, onAdd, onOpen }) {
  const id = pokemon.id;
  const cardRef = useRef(null);
  const [loadedDetail, setLoadedDetail] = useState(detail || null);
  const types = (detail || loadedDetail)?.types || [];
  useEffect(() => { if (detail) setLoadedDetail(detail); }, [detail]);
  useEffect(() => {
    if (detail || loadedDetail) return;
    const element = cardRef.current;
    if (!element) return;
    let active = true;
    const load = () => fetchPokemonDetail(id).then((data) => { if (active) setLoadedDetail(data); }).catch(() => {});
    if (typeof IntersectionObserver === "undefined") { load(); return () => { active = false; }; }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: "180px" });
    observer.observe(element);
    return () => { active = false; observer.disconnect(); };
  }, [id, detail, loadedDetail]);
  return <article className="pokemon-card" ref={cardRef}>
    <button className={`heart-btn ${favorite ? "active" : ""}`} onClick={(e) => { e.stopPropagation(); onFavorite(id); }} aria-label="Toggle favourite"><Heart size={17} fill={favorite ? "currentColor" : "none"}/></button>
    <button className="card-main" onClick={() => onOpen(pokemon)}>
      <span className="dex-id">#{String(id).padStart(4, "0")}</span>
      <PokemonImage pokemon={pokemon} />
      <strong>{displayName(pokemon.name)}</strong>
      <span className="type-row">{types.map(({ type }) => <i key={type.name} className={`type-pill ${type.name}`}>{type.name}</i>)}</span>
    </button>
    {onAdd && <button className="add-mini" onClick={() => onAdd(pokemon)}><Plus size={15}/> Add to team</button>}
  </article>;
}