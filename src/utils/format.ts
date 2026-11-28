export function formatCOP(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    return `${kg.toLocaleString('es-CO', { maximumFractionDigits: 2 })} kg (${grams.toLocaleString('es-CO')} g)`;
  }
  return `${grams.toLocaleString('es-CO')} g`;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * Tolerant fuzzy search for Spanish sensory terms (handles minor typos like "silikona", "auditibo", "cobiga").
 */
export function fuzzyMatchesQuery(query: string, searchableFields: string[]): boolean {
  const cleanQuery = normalizeText(query);
  if (!cleanQuery) return true;

  const haystack = normalizeText(searchableFields.join(' '));
  const tokens = cleanQuery.split(/\s+/).filter(Boolean);
  const words = haystack.split(/[^a-z0-9]+/).filter(Boolean);

  return tokens.every((token) => {
    if (haystack.includes(token)) return true;
    if (token.length < 3) return false;
    const maxDist = token.length <= 5 ? 1 : 2;
    return words.some((w) => {
      if (Math.abs(w.length - token.length) > maxDist + 2) return false;
      return levenshtein(token, w.slice(0, Math.max(token.length, w.length))) <= maxDist ||
        levenshtein(token, w) <= maxDist;
    });
  });
}
