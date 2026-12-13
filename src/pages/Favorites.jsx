import { useEffect, useState } from "react";
import PokemonCard from "../components/PokemonCard";
import { fetchPokemonDetail } from "../services/pokemonApi";
export default function Favorites({favorites,toggleFavorite,onOpen,onAdd}) {
  const [items,setItems]=useState([]);
  useEffect(()=>{let active=true;Promise.all(favorites.map(id=>fetchPokemonDetail(id).then(d=>({id:d.id,name:d.name,detail:d})).catch(()=>null))).then(rows=>active&&setItems(rows.filter(Boolean)));return()=>{active=false};},[favorites]);
  return <main className="page-shell"><section className="page-intro"><div><p className="eyebrow">YOUR SHORTLIST</p><h1>Favourite <em>Pokémon.</em></h1><p className="muted">The Pokémon you want to keep close.</p></div><div className="dex-count"><b>{favorites.length}</b><span>favourites</span></div></section>{favorites.length>0?<div className="pokemon-grid">{items.filter(p=>favorites.includes(p.id)).map(p=><PokemonCard key={p.id} pokemon={p} detail={p.detail} favorite onFavorite={toggleFavorite} onOpen={onOpen} onAdd={onAdd}/>)}</div>:<div className="empty-state"><h3>No favourites yet</h3><p>Tap the heart on any Pokémon card to save it here.</p></div>}</main>;
}