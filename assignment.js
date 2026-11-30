// Compare all 24 possible assignments. First minimize the worst rank, then
// maximize total satisfaction (equivalently minimize the sum of ranks).
(function (root) {
  function permutations(items) {
    if (!items.length) return [[]];
    return items.flatMap((item, i) => permutations(items.filter((_, j) => j !== i)).map(rest => [item, ...rest]));
  }
  function findBest(names, positions, ballots) {
    let best = null, matches = [];
    for (const choice of permutations(positions)) {
      const ranks = names.map((name, i) => ballots[name].indexOf(choice[i]) + 1);
      if (ranks.some(rank => rank === 0)) throw new Error('Invalid ballot');
      const score = [Math.max(...ranks), ranks.reduce((a, b) => a + b, 0)];
      const comparison = best === null ? -1 : score[0] - best[0] || score[1] - best[1];
      const assignment = names.map((name, i) => ({name, position: choice[i], rank: ranks[i]}));
      if (comparison < 0) { best = score; matches = [assignment]; }
      else if (comparison === 0) matches.push(assignment);
    }
    return {worstRank: best[0], totalRank: best[1], matches};
  }
  if (typeof module !== 'undefined') module.exports = {findBest};
  else root.findBest = findBest;
})(globalThis);
