/**
 * Text normalization and forgiving fuzzy matching engine for MusicKrillion.
 * Handles diacritics, punctuation, leading articles (Spanish & English),
 * parenthetical suffixes, and minor typos via Levenshtein distance.
 */

export function normalizeAnswer(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' y ')
    .replace(/\$/g, 's')
    .replace(/\*/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripLeadingArticle(normalized: string): string {
  return normalized.replace(/^(the|el|la|los|las|un|una)\s+/i, '').trim();
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }

  return prev[b.length];
}

export function isFuzzyMatch(userInput: string, candidate: string): boolean {
  const normUser = normalizeAnswer(userInput);
  const normCand = normalizeAnswer(candidate);

  if (!normUser || !normCand) return false;
  if (normUser === normCand) return true;

  const strippedUser = stripLeadingArticle(normUser);
  const strippedCand = stripLeadingArticle(normCand);
  if (strippedUser && strippedUser === strippedCand) return true;

  // Compare both full compact form ("theweekend" vs "theweeknd") and article-stripped compact form ("beatles" vs "beatles")
  const compactFullUser = normUser.replace(/\s+/g, '');
  const compactFullCand = normCand.replace(/\s+/g, '');
  if (compactFullUser === compactFullCand) return true;

  const compactUser = strippedUser.replace(/\s+/g, '');
  const compactCand = strippedCand.replace(/\s+/g, '');
  if (compactUser === compactCand) return true;

  // Don't allow fuzzy distance matching on very short 1-3 char strings (prevents false positives like "ye" vs "me")
  const minLen = Math.min(compactUser.length, compactCand.length);
  const maxLen = Math.max(compactUser.length, compactCand.length);
  if (minLen < 4) return false;

  const maxAllowedDist = maxLen <= 6 ? 1 : maxLen <= 12 ? 2 : Math.min(3, Math.floor(maxLen * 0.2));
  const distStripped = levenshteinDistance(compactUser, compactCand);
  if (distStripped <= maxAllowedDist) return true;

  const fullMaxLen = Math.max(compactFullUser.length, compactFullCand.length);
  const fullMaxAllowed =
    fullMaxLen <= 6 ? 1 : fullMaxLen <= 12 ? 2 : Math.min(3, Math.floor(fullMaxLen * 0.2));
  return levenshteinDistance(compactFullUser, compactFullCand) <= fullMaxAllowed;
}

export interface MatchableCandidate<T> {
  item: T;
  acceptedStrings: string[];
}

/**
 * Finds the best fuzzy match among candidates. Exact matches take priority over fuzzy matches.
 */
export function findBestMatch<T>(
  userInput: string,
  candidates: MatchableCandidate<T>[]
): T | null {
  const normUser = normalizeAnswer(userInput);
  if (!normUser) return null;
  const strippedUser = stripLeadingArticle(normUser);
  const compactUser = strippedUser.replace(/\s+/g, '');

  // Pass 1: exact normalized / article-stripped / compact match
  for (const c of candidates) {
    for (const s of c.acceptedStrings) {
      const nc = normalizeAnswer(s);
      if (!nc) continue;
      if (nc === normUser) return c.item;
      const sc = stripLeadingArticle(nc);
      if (sc === strippedUser || sc.replace(/\s+/g, '') === compactUser) {
        return c.item;
      }
    }
  }

  // Pass 2: best Levenshtein fuzzy match
  let bestItem: T | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const c of candidates) {
    for (const s of c.acceptedStrings) {
      if (!isFuzzyMatch(userInput, s)) continue;
      const sc = stripLeadingArticle(normalizeAnswer(s)).replace(/\s+/g, '');
      const dist = levenshteinDistance(compactUser, sc);
      if (dist < bestScore) {
        bestScore = dist;
        bestItem = c.item;
      }
    }
  }

  return bestItem;
}
