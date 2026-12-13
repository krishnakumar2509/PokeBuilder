import { useEffect } from "react";
import { Pencil, X } from "lucide-react";
import { displayName } from "../services/pokemonApi";
import PokemonImage from "./PokemonImage";
import { analyzeTeam } from "../utils/teamAnalysis";

const baseTotal = (p) => (p?.stats || []).reduce((sum, s) => sum + s.base_stat, 0);

// Large read-only popup for a saved team. Closes with the X button, the Close button,
// the Escape key, or a click on the dark backdrop.
export default function TeamViewModal({ team, details, onClose, onEdit }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = previous; };
  }, [onClose]);

  const loaded = team.pokemon.map((id) => details[id]).filter(Boolean);
  const analysis = analyzeTeam(loaded);
  const average = loaded.length ? Math.round(analysis.statTotal / loaded.length) : 0;

  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section className="team-view-modal" role="dialog" aria-modal="true" aria-label={`${team.name} team`}>
      <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><X /></button>
      <p className="eyebrow">TEAM</p>
      <h2 className="view-title">{team.name}</h2>
      <p className="muted">{team.pokemon.length} / 6 Pokémon</p>

      <div className="view-grid">{Array.from({ length: 6 }, (_, i) => {
        const id = team.pokemon[i], p = details[id];
        if (!id) return <div className="view-slot" key={i}><span className="slot-number">0{i + 1}</span><span className="slot-plus">+</span><small>Empty slot</small></div>;
        if (!p) return <div className="view-slot filled" key={i}><small>Loading…</small></div>;
        return <div className="view-slot filled" key={i}>
          <span className="dex-id">#{String(id).padStart(4, "0")}</span>
          <PokemonImage pokemon={{ id, name: p.name }} official />
          <strong>{displayName(p.name)}</strong>
          <span className="type-row">{p.types.map((x) => <i key={x.type.name} className={`type-pill ${x.type.name}`}>{x.type.name}</i>)}</span>
          <small className="view-bst">Base stats {baseTotal(p)}</small>
        </div>;
      })}</div>

      <div className="view-summary">
        <div><small>Members</small><b>{analysis.count}/6</b></div>
        <div><small>Total base stats</small><b>{analysis.statTotal}</b></div>
        <div><small>Average per Pokémon</small><b>{average}</b></div>
      </div>

      <div className="view-columns">
        <div><h3>Types on this team</h3>
          <div className="type-row left">{Object.keys(analysis.distribution).length ? Object.entries(analysis.distribution).map(([type, n]) => <i key={type} className={`type-pill ${type}`}>{type}{n > 1 ? ` ×${n}` : ""}</i>) : <span className="muted">No Pokémon yet.</span>}</div>
        </div>
        <div><h3>Most common weaknesses</h3>
          <div className="type-row left">{analysis.weakTo.length ? analysis.weakTo.slice(0, 6).map(([type, n]) => <i key={type} className={`type-pill ${type}`}>{type} · {n}</i>) : <span className="muted">Nothing to show yet.</span>}</div>
        </div>
        <div><h3>Defensive resistances</h3>
          <div className="type-row left">{analysis.resistedBy.length ? analysis.resistedBy.map(([type, n]) => <i key={type} className={`type-pill ${type}`}>{type} · {n}</i>) : <span className="muted">No resistance data yet.</span>}</div>
        </div>
        <div><h3>Immunities</h3>
          <div className="type-row left">{analysis.immuneTo.length ? analysis.immuneTo.map(([type, n]) => <i key={type} className={`type-pill ${type}`}>{type} · {n}</i>) : <span className="muted">No immunities yet.</span>}</div>
        </div>
        <div><h3>Offensive type coverage ({analysis.coverageCount}/{analysis.coverageTotal})</h3>
          <div className="type-row left">{analysis.coveredTypes.length ? analysis.coveredTypes.map((type) => <i key={type} className={`type-pill ${type}`}>{type}</i>) : <span className="muted">Add Pokémon to see coverage.</span>}</div>
        </div>
      </div>

      <div className="view-actions">
        <button className="btn btn-secondary" onClick={onClose}>Close</button>
        <button className="btn btn-primary" onClick={onEdit}><Pencil size={15} /> Edit team</button>
      </div>
    </section>
  </div>;
}
