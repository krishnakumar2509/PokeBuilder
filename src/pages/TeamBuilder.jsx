import { useEffect, useMemo, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";
import { ArrowLeft, Search, Save, X, ShieldCheck, AlertTriangle } from "lucide-react";
import { fetchPokemonDetail, fetchPokemonIndex, displayName } from "../services/pokemonApi";
import PokemonImage from "../components/PokemonImage";
import { analyzeTeam, conflictsWithTeam, getTypeOverlap } from "../utils/teamAnalysis";

// The builder edits a *draft* (name + Pokémon ids). Nothing is written to the saved team
// until the user presses "Save team", which then redirects to My Teams.
export default function TeamBuilder({ team, updateTeam, uniqueTypesOnly, setUniqueTypesOnly, onBack, onSaved }) {
  const [ids, setIds] = useState(team.pokemon);
  const [name, setName] = useState(team.name);
  const [index, setIndex] = useState([]);
  const [query, setQuery] = useState("");
  const [members, setMembers] = useState({});
  const [error, setError] = useState("");
  const savedRef = useRef(false);

  const dirty = name.trim() !== team.name || ids.length !== team.pokemon.length || ids.some((id, i) => id !== team.pokemon[i]);

  // Warn before leaving with unsaved changes (in-app navigation and closing the tab).
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !savedRef.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm("You have unsaved changes. Leave without saving?")) blocker.proceed(); else blocker.reset();
  }, [blocker]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => { fetchPokemonIndex().then(setIndex).catch((e) => setError(e.message)); }, []);
  useEffect(() => {
    let active = true;
    Promise.all(ids.map((id) => fetchPokemonDetail(id).then((d) => [id, d]).catch(() => null))).then((rows) => {
      if (active) setMembers((old) => ({ ...old, ...Object.fromEntries(rows.filter(Boolean)) }));
    });
    return () => { active = false; };
  }, [ids]);

  const candidates = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    return index.filter((p) => (p.name.includes(q.replace(/\s+/g, "-")) || String(p.id) === q) && !ids.includes(p.id)).slice(0, 12);
  }, [index, query, ids]);

  const details = ids.map((id) => members[id]).filter(Boolean);
  const overlaps = getTypeOverlap(details);
  const analysis = analyzeTeam(details);

  const add = async (p) => {
    setError("");
    if (ids.includes(p.id)) return setError("That Pokémon is already in this team.");
    if (ids.length >= 6) return setError("Your team already has six Pokémon.");
    try {
      const d = await fetchPokemonDetail(p.id);
      if (uniqueTypesOnly) {
        const current = await Promise.all(ids.map((id) => fetchPokemonDetail(id)));
        const conflicts = conflictsWithTeam(current, d);
        if (conflicts.length) return setError(`Type overlap: ${conflicts.join(", ")} already appears in this team.`);
      }
      setMembers((old) => ({ ...old, [p.id]: d }));
      setIds((prev) => (prev.includes(p.id) || prev.length >= 6 ? prev : [...prev, p.id]));
    } catch (e) { setError(e.message); }
  };
  const remove = (id) => setIds((prev) => prev.filter((x) => x !== id));

  const save = () => {
    const finalName = name.trim();
    if (!finalName) return setError("Give your team a name before saving.");
    savedRef.current = true;
    updateTeam(team.id, { name: finalName, pokemon: ids });
    onSaved(finalName);
  };

  const saveButton = (
    <button className="btn btn-primary save-btn" onClick={save}><Save size={16} /> Save team</button>
  );

  return <main className="page-shell">
    <button className="back-link" onClick={onBack}><ArrowLeft size={17} /> Back to teams</button>
    <section className="page-intro builder-intro">
      <div>
        <p className="eyebrow">TEAM WORKSHOP</p>
        <input className="team-name-input" value={name} maxLength={50} onChange={(e) => { setName(e.target.value); setError(""); }} aria-label="Team name" placeholder="Name your team" />
        <p className="muted">Build a lineup of up to six Pokémon, then save it.</p>
      </div>
      <div className="builder-top-actions">
        {dirty && <span className="unsaved-pill">Unsaved changes</span>}
        <span className="team-counter">{ids.length} / 6</span>
        {saveButton}
      </div>
    </section>
    <div className="builder-layout">
      <section className="builder-main">
        <div className="builder-panel">
          <div className="panel-heading"><div><h2>Your lineup</h2><p className="muted">Add Pokémon below, remove with the ✕, then save.</p></div></div>
          <div className="builder-slots">{Array.from({ length: 6 }, (_, i) => {
            const id = ids[i], p = members[id];
            return <div className={`builder-slot ${id ? "occupied" : ""}`} key={i}>{id && p ? <>
              <button className="remove-member" onClick={() => remove(id)} aria-label="Remove Pokémon"><X size={15} /></button>
              <PokemonImage pokemon={{ id, name: p.name }} official />
              <b>{displayName(p.name)}</b>
              <span className="type-row">{p.types.map((x) => <i key={x.type.name} className={`type-pill ${x.type.name}`}>{x.type.name}</i>)}</span>
            </> : <><span className="slot-number">0{i + 1}</span><span className="slot-plus">+</span><small>Empty slot</small></>}</div>;
          })}</div>
          <div className="builder-actions">
            <button className="btn btn-secondary" onClick={onBack}>Cancel</button>
            {saveButton}
          </div>
        </div>
        <div className="builder-panel">
          <h2>Add Pokémon</h2>
          <label className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or Pokédex number…" /></label>
          {error && <p className="error-text">{error}</p>}
          <div className="candidate-list">{candidates.map((p) => <Candidate key={p.id} pokemon={p} onAdd={add} />)}</div>
        </div>
      </section>
      <aside className="analysis-panel">
        <div className="panel-heading"><div><h2>Team analysis</h2><p className="muted">A quick look at your lineup.</p></div></div>
        <label className="toggle-row"><span><b>Unique types only</b><small>Prevent any repeated type</small></span><input type="checkbox" checked={uniqueTypesOnly} onChange={(e) => setUniqueTypesOnly(e.target.checked)} /></label>
        {uniqueTypesOnly && <p className="analysis-note"><ShieldCheck size={15} /> New Pokémon are blocked if any of their types already exists on the team.</p>}
        {overlaps.length > 0 && <p className="warning-note"><AlertTriangle size={15} /> Repeated types: {[...new Set(overlaps.map((x) => x.type))].join(", ")}</p>}
        <div className="analysis-stat"><span>Members</span><b>{analysis.count}/6</b></div>
        <div className="analysis-stat"><span>Combined base stats</span><b>{analysis.statTotal}</b></div>
        <h3>Type coverage</h3>
        <div className="coverage-list">{Object.entries(analysis.distribution).length ? Object.entries(analysis.distribution).map(([type, count]) => <div key={type}><i className={`type-pill ${type}`}>{type}</i><span>{count} {count === 1 ? "member" : "members"}</span></div>) : <p className="muted">Add Pokémon to see type coverage.</p>}</div>
        <h3>Potential weaknesses</h3>
        {analysis.weakTo.length ? <div className="coverage-list">{analysis.weakTo.slice(0, 8).map(([type, n]) => <div key={type}><i className={`type-pill ${type}`}>{type}</i><span>{n} {n === 1 ? "member" : "members"} weak</span></div>)}</div> : <p className="muted">No clear weakness data yet.</p>}
        <h3>Defensive resistances</h3>
        {analysis.resistedBy.length ? <div className="type-row left">{analysis.resistedBy.map(([type, n]) => <i key={type} className={`type-pill ${type}`} title={`${n} team member(s) resist this type`}>{type} · {n}</i>)}</div> : <p className="muted">Add Pokémon to see resistances.</p>}
        <h3>Immunities</h3>
        {analysis.immuneTo.length ? <div className="type-row left">{analysis.immuneTo.map(([type, n]) => <i key={type} className={`type-pill ${type}`} title={`${n} team member(s) are immune`}>{type} · {n}</i>)}</div> : <p className="muted">No type immunities in this lineup yet.</p>}
        <h3>Offensive type coverage</h3>
        <p className="muted coverage-caption">{analysis.coverageCount}/{analysis.coverageTotal} defending types can be hit super-effectively by at least one of your Pokémon's types.</p>
        <div className="type-row left">{analysis.coveredTypes.map((type) => <i key={type} className={`type-pill ${type}`}>{type}</i>)}</div>
        {analysis.offensiveCoverage.length > 0 && <div className="coverage-list coverage-offense">{analysis.offensiveCoverage.map(([type, n]) => <div key={type}><i className={`type-pill ${type}`}>{type}</i><span>Super-effective vs {n} types</span></div>)}</div>}
      </aside>
    </div>
  </main>;
}

function Candidate({ pokemon, onAdd }) {
  const [detail, setDetail] = useState(null);
  useEffect(() => { let alive = true; fetchPokemonDetail(pokemon.id).then((d) => alive && setDetail(d)).catch(() => {}); return () => { alive = false; }; }, [pokemon.id]);
  return <div className="candidate-row">
    <PokemonImage pokemon={pokemon} />
    <span><b>{displayName(pokemon.name)}</b><small>#{String(pokemon.id).padStart(4, "0")}</small></span>
    <div className="type-row">{detail?.types?.map((x) => <i key={x.type.name} className={`type-pill ${x.type.name}`}>{x.type.name}</i>)}</div>
    <button className="btn btn-secondary add-btn" onClick={() => onAdd(pokemon)}>Add</button>
  </div>;
}
