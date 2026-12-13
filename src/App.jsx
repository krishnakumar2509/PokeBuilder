import { useCallback, useState } from "react";
import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import Header from "./components/Header";
import PokemonModal from "./components/PokemonModal";
import Pokedex from "./pages/Pokedex";
import Teams from "./pages/Teams";
import TeamBuilder from "./pages/TeamBuilder";
import Favorites from "./pages/Favorites";
import useTeams from "./hooks/useTeams";
import { fetchPokemonDetail } from "./services/pokemonApi";
import { downloadJson } from "./utils/storage";
import { conflictsWithTeam } from "./utils/teamAnalysis";

export default function App() {
  const app = useTeams(), navigate = useNavigate();
  const [selected,setSelected]=useState(null),[addTarget,setAddTarget]=useState(null);
  const openPokemon=useCallback((p)=>setSelected(p),[]);
  const addFromCard=(p)=>{if(app.teams.length===0){const id=app.createTeam("My First Team",[p.id]);navigate(`/teams/${id}`);return;}setAddTarget({pokemon:p});};
  const closeWithMessage=(message)=>{setAddTarget(null);window.alert(message);};
  const chooseTeam=async(teamId)=>{const pokemon=addTarget?.pokemon,team=app.teams.find(t=>t.id===teamId);if(!pokemon||!team)return;if(team.pokemon.includes(pokemon.id))return closeWithMessage("That Pokémon is already in this team.");if(team.pokemon.length>=6)return closeWithMessage("That team already has six Pokémon.");if(app.uniqueTypesOnly&&team.pokemon.length){try{const [candidate,...members]=await Promise.all([pokemon.id,...team.pokemon].map(id=>fetchPokemonDetail(id)));const conflicts=conflictsWithTeam(members,candidate);if(conflicts.length)return closeWithMessage(`Unique types is on: ${conflicts.join(", ")} already appears in "${team.name}".`);}catch(e){return closeWithMessage(e.message);}}app.addPokemon(teamId,pokemon.id);setAddTarget(null);navigate(`/teams/${teamId}`);};
  return <div className="app"><Header/>{app.storageWarning&&<div className="storage-warning">Browser storage is full. Export your teams and free up storage.</div>}
    <Routes>
      <Route path="/" element={<Pokedex favorites={app.favorites} toggleFavorite={app.toggleFavorite} onOpen={openPokemon} onAdd={addFromCard}/>}/>
      <Route path="/teams" element={<Teams teams={app.teams} createTeam={app.createTeam} renameTeam={app.renameTeam} deleteTeam={app.deleteTeam} duplicateTeam={app.duplicateTeam} exportData={app.exportData} importTeams={app.importTeams} onEdit={(id)=>navigate(`/teams/${id}`)}/>}/>
      <Route path="/teams/:teamId" element={<BuilderRoute teams={app.teams} updateTeam={app.updateTeam} uniqueTypesOnly={app.uniqueTypesOnly} setUniqueTypesOnly={app.setUniqueTypesOnly} onBack={()=>navigate("/teams")} onSaved={(name)=>navigate("/teams",{state:{saved:name}})}/>}/>
      <Route path="/favorites" element={<Favorites favorites={app.favorites} toggleFavorite={app.toggleFavorite} onOpen={openPokemon} onAdd={addFromCard}/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
    {selected&&<PokemonModal pokemon={selected} onClose={()=>setSelected(null)}/>}
    {addTarget&&!addTarget.teamId&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setAddTarget(null)}><section className="choose-team-modal"><h2>Add to which team?</h2><p className="muted">Choose a team for this Pokémon.</p>{app.teams.map(t=><button className="choose-team-row" key={t.id} onClick={()=>chooseTeam(t.id)}><span>{t.name}</span><small>{t.pokemon.length}/6</small></button>)}<button className="btn btn-secondary full-btn" onClick={()=>{const id=app.createTeam("New Team",[addTarget.pokemon.id]);setAddTarget(null);navigate(`/teams/${id}`);}}>Create new team</button></section></div>}
    <footer className="footer"><span>PokéBuilder</span><span>Pokémon data provided by PokéAPI · Fan-made project, not affiliated with Nintendo or The Pokémon Company.</span><button onClick={()=>downloadJson("pokebuilder-backup.json",app.exportData)}>Backup data</button></footer>
  </div>;
}
function BuilderRoute(props) { const {teamId}=useParams();const team=props.teams.find(t=>t.id===teamId);return team?<TeamBuilder key={team.id} {...props} team={team}/>:<Navigate to="/teams" replace/>; }