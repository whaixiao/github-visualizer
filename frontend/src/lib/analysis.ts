import type { Repo } from './types.ts';

export type SortKey = 'stars' | 'forks' | 'updated';

export interface LanguageStat {
  name: string;
  count: number;
  percent: number;
}

const MAX_LANGUAGES = 7;

/** Nº de repos por lenguaje principal; los menos usados se agrupan en «Otros». */
export function languageStats(repos: Repo[]): LanguageStat[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const top = sorted.slice(0, MAX_LANGUAGES);
  const rest = sorted.slice(MAX_LANGUAGES).reduce((sum, [, n]) => sum + n, 0);
  if (rest > 0) top.push(['Otros', rest]);

  return top.map(([name, count]) => ({ name, count, percent: Math.round((count / total) * 1000) / 10 }));
}

/** Repos creados por año, sin huecos entre el primero y el último. */
export function reposByYear(repos: Repo[]): { year: string; repos: number }[] {
  if (repos.length === 0) return [];
  const counts = new Map<number, number>();
  for (const repo of repos) {
    const year = new Date(repo.created_at).getUTCFullYear();
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  const years = [...counts.keys()];
  const result = [];
  for (let y = Math.min(...years); y <= Math.max(...years); y++) {
    result.push({ year: String(y), repos: counts.get(y) ?? 0 });
  }
  return result;
}

export function totals(repos: Repo[]) {
  return repos.reduce(
    (acc, r) => ({ stars: acc.stars + r.stargazers_count, forks: acc.forks + r.forks_count }),
    { stars: 0, forks: 0 },
  );
}

export function sortRepos(repos: Repo[], key: SortKey): Repo[] {
  const value = (r: Repo) =>
    key === 'stars' ? r.stargazers_count : key === 'forks' ? r.forks_count : Date.parse(r.pushed_at);
  return [...repos].sort((a, b) => value(b) - value(a) || a.name.localeCompare(b.name));
}
