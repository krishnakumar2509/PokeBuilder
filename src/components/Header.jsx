import { NavLink } from "react-router-dom";
const Pokeball = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h6.2M15.3 12h6.2"/><circle cx="12" cy="12" r="3.2"/></svg>
);
export default function Header() {
  return <header className="topbar"><NavLink to="/" className="brand"><span className="brand-mark"><Pokeball size={23}/></span><span>Poké<span>Builder</span></span></NavLink><nav><NavLink to="/">Pokédex</NavLink><NavLink to="/teams">My Teams</NavLink><NavLink to="/favorites">Favourites</NavLink></nav><span className="top-note">Gotta build 'em all</span></header>;
}