const TYPE_CHART = {
  normal: { rock: .5, ghost: 0, steel: .5 }, fire: { fire: .5, water: .5, grass: 2, ice: 2, bug: 2, rock: .5, dragon: .5, steel: 2 },
  water: { fire: 2, water: .5, grass: .5, ground: 2, rock: 2, dragon: .5 }, electric: { water: 2, electric: .5, grass: .5, ground: 0, flying: 2, dragon: .5 },
  grass: { fire: .5, water: 2, grass: .5, poison: .5, ground: 2, flying: .5, bug: .5, rock: 2, dragon: .5, steel: .5 },
  ice: { fire: .5, water: .5, grass: 2, ice: .5, ground: 2, flying: 2, dragon: 2, steel: .5 },
  fighting: { normal: 2, ice: 2, poison: .5, flying: .5, psychic: .5, bug: .5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: .5 },
  poison: { grass: 2, poison: .5, ground: .5, rock: .5, ghost: .5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: .5, poison: 2, flying: 0, bug: .5, rock: 2, steel: 2 },
  flying: { electric: .5, grass: 2, fighting: 2, bug: 2, rock: .5, steel: .5 },
  psychic: { fighting: 2, poison: 2, psychic: .5, dark: 0, steel: .5 },
  bug: { fire: .5, grass: 2, fighting: .5, poison: .5, flying: .5, psychic: 2, ghost: .5, dark: 2, steel: .5, fairy: .5 },
  rock: { fire: 2, ice: 2, fighting: .5, ground: .5, flying: 2, bug: 2, steel: .5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: .5 },
  dragon: { dragon: 2, steel: .5, fairy: 0 },
  dark: { fighting: .5, psychic: 2, ghost: 2, dark: .5, fairy: .5 },
  steel: { fire: .5, water: .5, electric: .5, ice: 2, rock: 2, fairy: 2, steel: .5 },
  fairy: { fire: .5, fighting: 2, poison: .5, dragon: 2, dark: 2, steel: .5 }
};
export function getTypeOverlap(teamDetails) {
  const seen = new Map(), conflicts = [];
  teamDetails.forEach((pokemon) => {
    (pokemon?.types || []).forEach(({ type }) => {
      const name = type.name;
      if (seen.has(name)) conflicts.push({ type: name, first: seen.get(name), second: pokemon.name });
      else seen.set(name, pokemon.name);
    });
  });
  return conflicts;
}
export function conflictsWithTeam(teamDetails, candidate) {
  const used = new Set(teamDetails.flatMap((p) => (p?.types || []).map(({ type }) => type.name)));
  return (candidate?.types || []).map(({ type }) => type.name).filter((t) => used.has(t));
}
export function analyzeTeam(teamDetails) {
  const distribution = {};
  teamDetails.forEach((p) => (p?.types || []).forEach(({ type }) => { distribution[type.name] = (distribution[type.name] || 0) + 1; }));
  const weaknessCounts = {}, resistanceCounts = {}, immunityCounts = {};
  const attackTypes = Object.keys(TYPE_CHART);
  const teamAttackTypes = new Set();
  const coveredDefendingTypes = new Set();
  teamDetails.forEach((pokemon) => {
    const defenses = (pokemon?.types || []).map(({ type }) => type.name);
    const ownTypes = defenses;
    ownTypes.forEach((type) => teamAttackTypes.add(type));

    attackTypes.forEach((attacking) => {
      const multiplier = defenses.reduce((value, defending) => value * (TYPE_CHART[attacking]?.[defending] ?? 1), 1);
      if (multiplier > 1) weaknessCounts[attacking] = (weaknessCounts[attacking] || 0) + 1;
      else if (multiplier === 0) immunityCounts[attacking] = (immunityCounts[attacking] || 0) + 1;
      else if (multiplier < 1) resistanceCounts[attacking] = (resistanceCounts[attacking] || 0) + 1;
    });

    ownTypes.forEach((attacking) => {
      attackTypes.forEach((defending) => {
        if ((TYPE_CHART[attacking]?.[defending] ?? 1) > 1) coveredDefendingTypes.add(defending);
      });
    });
  });
  const sortCounts = (counts) => Object.entries(counts).sort((a,b) => b[1]-a[1]);
  const weakTo = sortCounts(weaknessCounts);
  const resistedBy = sortCounts(resistanceCounts);
  const immuneTo = sortCounts(immunityCounts);
  const offensiveCoverage = [...teamAttackTypes].map((attacking) => [
    attacking,
    attackTypes.filter((defending) => (TYPE_CHART[attacking]?.[defending] ?? 1) > 1).length
  ]).sort((a,b) => b[1]-a[1]);
  const statTotal = teamDetails.reduce((sum, p) => sum + (p?.stats || []).reduce((n, s) => n + s.base_stat, 0), 0);
  return {
    distribution, weakTo, resistedBy, immuneTo, offensiveCoverage,
    coveredTypes: [...coveredDefendingTypes].sort(),
    coverageCount: coveredDefendingTypes.size,
    coverageTotal: attackTypes.length,
    statTotal, count: teamDetails.length
  };
}