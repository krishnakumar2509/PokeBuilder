import { Copy, Eye, Pencil, Trash2 } from "lucide-react";
import { displayName } from "../services/pokemonApi";
import PokemonImage from "./PokemonImage";
export default function TeamCard({ team, details, onView, onEdit, onRename, onDuplicate, onDelete }) {
  return <article className="team-card"><div className="team-card-head"><div><p className="eyebrow">CUSTOM TEAM</p><h3>{team.name}</h3><span className="muted">{team.pokemon.length}/6 members</span></div><div className="team-actions"><button className="icon-btn" title="Rename" onClick={onRename}><Pencil size={16}/></button><button className="icon-btn" title="Duplicate" onClick={onDuplicate}><Copy size={16}/></button><button className="icon-btn danger" title="Delete" onClick={onDelete}><Trash2 size={16}/></button></div></div>
    <div className="team-mini-grid">{Array.from({length:6},(_,i)=>{const id=team.pokemon[i], p=details[id];return <div className={`team-mini-slot ${id?"filled":""}`} key={i}>{id&&p?<><PokemonImage pokemon={{ id, name: p.name }} /><small>{displayName(p.name)}</small></>:<span>+</span>}</div>})}</div>
    <div className="team-card-actions"><button className="btn btn-secondary" onClick={onView}><Eye size={15}/> View</button><button className="btn btn-primary" onClick={onEdit}><Pencil size={15}/> Edit team</button></div>
  </article>;
}