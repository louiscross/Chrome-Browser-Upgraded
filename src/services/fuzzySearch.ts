export interface FuzzyMatchResult<T> {
  readonly item: T;
  readonly score: number;
}

/**
 * Calculate fuzzy match score for a pattern against a candidate text.
 * Higher score = higher relevance. 0 = no match (filtered out).
 */
export function calculateFuzzyScore(pattern: string, text: string): number {
  if (!pattern || !pattern.trim()) return 1;
  if (!text) return 0;

  const p = pattern.toLowerCase().trim();
  const t = text.toLowerCase().trim();

  // 1. Exact match (Highest relevance)
  if (t === p) return 10000;

  // 2. Starts with pattern
  if (t.startsWith(p)) return 5000 + (100 - Math.min(99, p.length));

  // 3. Word-boundary substring match (e.g. "morocco" in "Trip to Morocco")
  const words = t.split(/[\s\-_\/.:]+/);
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (word === p) {
      return 4000 - i * 10;
    }
    if (word.startsWith(p)) {
      return 3500 - i * 10;
    }
  }

  // 4. General continuous substring match
  const substrIdx = t.indexOf(p);
  if (substrIdx !== -1) {
    const boundaryBonus = substrIdx === 0 || /[\s\-_./]/.test(t[substrIdx - 1]) ? 200 : 0;
    return 2000 + boundaryBonus - Math.min(500, substrIdx);
  }

  // 5. Acronym / Initials match (e.g. "gm" -> "Google Maps", "gh" -> "GitHub")
  if (p.length >= 2 && p.length <= 5) {
    const initials = words.map((w) => w[0]).join('');
    if (initials.startsWith(p)) {
      return 1500;
    }
    if (initials.includes(p)) {
      return 1200;
    }
  }

  // 6. Tight subsequence match: only accepted if characters are clustered together (density > 60%)
  // Prevents random noise across 200-character URLs
  if (p.length >= 3) {
    let pIdx = 0;
    let firstMatchIdx = -1;
    let lastMatchIdx = -1;
    let consecutiveCount = 0;
    let maxConsecutive = 0;

    for (let tIdx = 0; tIdx < t.length && pIdx < p.length; tIdx++) {
      if (t[tIdx] === p[pIdx]) {
        if (firstMatchIdx === -1) firstMatchIdx = tIdx;
        lastMatchIdx = tIdx;
        consecutiveCount++;
        if (consecutiveCount > maxConsecutive) {
          maxConsecutive = consecutiveCount;
        }
        pIdx++;
      } else {
        consecutiveCount = 0;
      }
    }

    // Must match all query characters
    if (pIdx === p.length && firstMatchIdx !== -1 && lastMatchIdx !== -1) {
      const matchSpan = lastMatchIdx - firstMatchIdx + 1;
      const density = p.length / matchSpan;

      // Only allow tight matches: density must be >= 60% OR have at least 3 consecutive letters
      if (density >= 0.6 || maxConsecutive >= 3) {
        return Math.round(500 * density) + maxConsecutive * 50;
      }
    }
  }

  return 0;
}

/**
 * High-accuracy multi-field search across an array of items
 */
export function fuzzySearch<T>(
  items: readonly T[],
  query: string,
  keyExtractor: (item: T) => readonly string[]
): readonly T[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return [...items];
  }

  // Split query into tokens for multi-term queries (e.g. "morocco trip")
  const tokens = trimmed.toLowerCase().split(/\s+/).filter(Boolean);

  const scoredEntries = items
    .map((item) => {
      const keys = keyExtractor(item).filter(Boolean);

      // Every token must match at least one key
      let totalScore = 0;
      let allTokensMatched = true;

      for (const token of tokens) {
        let bestTokenScore = 0;
        for (let k = 0; k < keys.length; k++) {
          const keyScore = calculateFuzzyScore(token, keys[k]);
          // Prioritize earlier keys (e.g. title is index 0, domain is index 1)
          const fieldWeight = k === 0 ? 1.5 : k === 1 ? 1.2 : 1.0;
          const weightedScore = keyScore * fieldWeight;
          if (weightedScore > bestTokenScore) {
            bestTokenScore = weightedScore;
          }
        }

        if (bestTokenScore === 0) {
          allTokensMatched = false;
          break;
        }

        totalScore += bestTokenScore;
      }

      return {
        item,
        score: allTokensMatched ? totalScore : 0,
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scoredEntries.map((entry) => entry.item);
}
