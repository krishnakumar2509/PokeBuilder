import { useEffect, useMemo, useState } from "react";
import { loadAppState, saveAppState } from "../utils/storage";

const makeId = () => globalThis.crypto?.randomUUID?.() || `team-${Date.now()}-${Math.random().toString(16).slice(2)}`;
export default function useTeams() {
  const [state, setState] = useState(loadAppState);
  const [storageWarning, setStorageWarning] = useState(false);
  useEffect(() => { setStorageWarning(!saveAppState(state)); }, [state]);
  const teams = state.teams;
  const favorites = state.favorites;
  const createTeam = (name, pokemonIds = []) => {
    const team = { id: makeId(), name: name.trim() || "My Team", pokemon: pokemonIds.slice(0, 6), createdAt: new Date().toISOString() };
    setState((s) => ({ ...s, teams: [team, ...s.teams] }));
    return team.id;
  };
  const renameTeam = (id, name) => setState((s) => ({ ...s, teams: s.teams.map((t) => t.id === id ? { ...t, name: name.trim() || t.name } : t) }));
  const updateTeam = (id, { name, pokemon }) => setState((s) => ({ ...s, teams: s.teams.map((t) => t.id === id ? {
    ...t,
    name: (name ?? t.name).trim() || t.name,
    pokemon: Array.isArray(pokemon) ? [...new Set(pokemon)].slice(0, 6) : t.pokemon,
    updatedAt: new Date().toISOString()
  } : t) }));
  const deleteTeam = (id) => setState((s) => ({ ...s, teams: s.teams.filter((t) => t.id !== id) }));
  const duplicateTeam = (id) => {
    const source = teams.find((t) => t.id === id); if (!source) return;
    setState((s) => ({ ...s, teams: [{ ...source, id: makeId(), name: `${source.name} Copy`, createdAt: new Date().toISOString() }, ...s.teams] }));
  };
  const addPokemon = (teamId, pokemonId) => {
    const currentTeam = teams.find((team) => team.id === teamId);
    if (!currentTeam) return "missing";
    if (currentTeam.pokemon.includes(pokemonId)) return "duplicate";
    if (currentTeam.pokemon.length >= 6) return "full";
    setState((s) => ({ ...s, teams: s.teams.map((team) => team.id === teamId && team.pokemon.length < 6 && !team.pokemon.includes(pokemonId)
      ? { ...team, pokemon: [...team.pokemon, pokemonId] } : team) }));
    return "added";
  };
  const removePokemon = (teamId, pokemonId) => setState((s) => ({ ...s, teams: s.teams.map((t) => t.id === teamId ? { ...t, pokemon: t.pokemon.filter((id) => id !== pokemonId) } : t) }));
  const toggleFavorite = (id) => setState((s) => ({ ...s, favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id] }));
  const setUniqueTypesOnly = (value) => setState((s) => ({ ...s, uniqueTypesOnly: value }));
  const importTeams = (payload) => {
    const incoming = Array.isArray(payload) ? payload : payload?.teams;
    if (!Array.isArray(incoming)) throw new Error("JSON must contain a teams array.");
    const cleaned = incoming.filter((t) => t && typeof t.name === "string" && Array.isArray(t.pokemon)).map((t) => ({
      id: makeId(), name: t.name.slice(0, 50), pokemon: [...new Set(t.pokemon.map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 6), createdAt: new Date().toISOString()
    }));
    setState((s) => ({ ...s, teams: [...cleaned, ...s.teams] }));
    return cleaned.length;
  };
  const exportData = useMemo(() => ({ app: "PokéBuilder", version: 1, exportedAt: new Date().toISOString(), teams, favorites, uniqueTypesOnly: state.uniqueTypesOnly }), [teams, favorites, state.uniqueTypesOnly]);
  return { teams, favorites, uniqueTypesOnly: state.uniqueTypesOnly, storageWarning, createTeam, renameTeam, updateTeam, deleteTeam, duplicateTeam, addPokemon, removePokemon, toggleFavorite, setUniqueTypesOnly, importTeams, exportData };
}