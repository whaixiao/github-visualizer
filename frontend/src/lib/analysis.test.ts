import { test } from 'node:test';
import assert from 'node:assert/strict';
import { languageStats, reposByYear, sortRepos, totals } from './analysis.ts';
import type { Repo } from './types.ts';

let nextId = 1;
const repo = (overrides: Partial<Repo>): Repo => ({
  id: nextId++,
  name: `repo-${nextId}`,
  html_url: '',
  description: null,
  language: null,
  stargazers_count: 0,
  forks_count: 0,
  fork: false,
  archived: false,
  created_at: '2024-01-01T00:00:00Z',
  pushed_at: '2024-01-01T00:00:00Z',
  ...overrides,
});

test('languageStats cuenta, ordena, calcula % e ignora repos sin lenguaje', () => {
  const stats = languageStats([
    repo({ language: 'TypeScript' }),
    repo({ language: 'TypeScript' }),
    repo({ language: 'Java' }),
    repo({ language: null }),
  ]);
  assert.deepEqual(stats, [
    { name: 'TypeScript', count: 2, percent: 66.7 },
    { name: 'Java', count: 1, percent: 33.3 },
  ]);
});

test('languageStats agrupa los lenguajes minoritarios en «Otros»', () => {
  const langs = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
  const stats = languageStats(langs.map((language) => repo({ language })));
  assert.equal(stats.length, 8);
  assert.deepEqual(stats.at(-1), { name: 'Otros', count: 2, percent: 22.2 });
});

test('reposByYear rellena los años vacíos', () => {
  const result = reposByYear([
    repo({ created_at: '2020-05-01T00:00:00Z' }),
    repo({ created_at: '2022-01-01T00:00:00Z' }),
    repo({ created_at: '2022-12-31T00:00:00Z' }),
  ]);
  assert.deepEqual(result, [
    { year: '2020', repos: 1 },
    { year: '2021', repos: 0 },
    { year: '2022', repos: 2 },
  ]);
  assert.deepEqual(reposByYear([]), []);
});

test('totals y sortRepos', () => {
  const a = repo({ name: 'a', stargazers_count: 5, forks_count: 1, pushed_at: '2024-01-01T00:00:00Z' });
  const b = repo({ name: 'b', stargazers_count: 1, forks_count: 9, pushed_at: '2025-01-01T00:00:00Z' });
  assert.deepEqual(totals([a, b]), { stars: 6, forks: 10 });
  assert.deepEqual(sortRepos([b, a], 'stars').map((r) => r.name), ['a', 'b']);
  assert.deepEqual(sortRepos([a, b], 'forks').map((r) => r.name), ['b', 'a']);
  assert.deepEqual(sortRepos([a, b], 'updated').map((r) => r.name), ['b', 'a']);
});
