import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Plus, Download, Upload } from "lucide-react";
import TeamCard from "../components/TeamCard";
import TeamViewModal from "../components/TeamViewModal";
import { fetchPokemonDetail } from "../services/pokemonApi";
import { downloadJson, readJsonFile } from "../utils/storage";
export default function Teams({teams,createTeam,renameTeam,deleteTeam,duplicateTeam,exportData,importTeams,onEdit}) {
  const location=useLocation();
  const [name,setName]=useState(""),[details,setDetails]=useState({}),[message,setMessage]=useState(location.state?.saved?`Saved "${location.state.saved}".`:""),[viewingId,setViewingId]=useState(null);
  const closeView=useCallback(()=>setViewingId(null),[]);
  const viewing=teams.find(t=>t.id===viewingId);
  useEffect(()=>{let active=true;const ids=[...new Set(teams.flatMap(t=>t.pokemon))].filter(id=>!details[id]);Promise.all(ids.map(id=>fetchPokemonDetail(id).then(d=>[id,d]).catch(()=>null))).then(rows=>{if(active)setDetails(old=>({...old,...Object.fromEntries(rows.filter(Boolean))}));});return()=>{active=false};},[teams]);
  const create=()=>{if(!name.trim())return;createTeam(name);setName("");};
  const importFile=async(e)=>{const file=e.target.files?.[0];if(!file)return;try{const count=importTeams(await readJsonFile(file));setMessage(`Imported ${count} team(s).`);}catch(err){setMessage(err.message);}e.target.value="";};
  return <main className="page-shell"><section className="page-intro"><div><p className="eyebrow">YOUR COLLECTION</p><h1>My <em>teams.</em></h1><p className="muted">Create lineups, experiment with combinations, and keep your favourites close.</p></div><div className="dex-count"><b>{teams.length}</b><span>saved teams</span></div></section>
    <section className="create-team-panel"><div><h2>Create a new team</h2><p className="muted">Give your lineup a name to get started.</p></div><div className="create-controls"><input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&create()} placeholder="e.g. Kanto favourites"/><button className="btn btn-primary" onClick={create} disabled={!name.trim()}><Plus size={17}/> Create team</button></div></section>
    <div className="team-tools"><span>{teams.length} {teams.length===1?"team":"teams"}</span><div><button className="btn btn-secondary" onClick={()=>downloadJson("pokebuilder-backup.json",exportData)}><Download size={16}/> Export JSON</button><label className="btn btn-secondary file-btn"><Upload size={16}/> Import JSON<input type="file" accept="application/json,.json" onChange={importFile}/></label></div></div>
    {message&&<p className="notice">{message}</p>}
    {teams.length?<div className="team-grid">{teams.map(t=><TeamCard key={t.id} team={t} details={details} onView={()=>setViewingId(t.id)} onEdit={()=>onEdit(t.id)} onRename={()=>{const value=window.prompt("New team name",t.name);if(value?.trim())renameTeam(t.id,value);}} onDuplicate={()=>duplicateTeam(t.id)} onDelete={()=>window.confirm(`Delete "${t.name}"?`)&&deleteTeam(t.id)}/>)}</div>:<div className="empty-state"><div className="empty-ball">＋</div><h3>Your first team is waiting</h3><p>Create a team above, then add up to six Pokémon.</p></div>}
    {viewing&&<TeamViewModal team={viewing} details={details} onClose={closeView} onEdit={()=>onEdit(viewing.id)}/>}
  </main>;
}