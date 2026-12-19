import type { GitHubProfile, Repo, UserData } from './types';

const API = 'https://api.github.com';
const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_PREFIX = 'ghv:v2:';
const PER_PAGE = 100;
// shortcut: máximo 5 páginas (500 repos) para no gastar el límite de 60 peticiones/hora sin token
const MAX_PAGES = 5;

export type GitHubErrorKind = 'not-found' | 'rate-limit' | 'network' | 'unknown';

export class GitHubError extends Error {
  readonly kind: GitHubErrorKind;
  readonly resetAt?: Date;

  constructor(kind: GitHubErrorKind, message: string, resetAt?: Date) {
    super(message);
    this.kind = kind;
    this.resetAt = resetAt;
  }
}

/** Nombres de usuario válidos en GitHub: letras, números y guiones, máx. 39. */
export const isValidUsername = (name: string) => /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(name);

async function getJson<T>(path: string): Promise<{ data: T; link: string | null }> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { headers: { Accept: 'application/vnd.github+json' } });
  } catch {
    throw new GitHubError('network', 'No se pudo conectar con GitHub. Revisa tu conexión.');
  }

  if (res.status === 404) throw new GitHubError('not-found', 'Ese usuario no existe en GitHub.');
  if ((res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0') {
    const reset = Number(res.headers.get('x-ratelimit-reset'));
    throw new GitHubError(
      'rate-limit',
      'Has alcanzado el límite de peticiones a la API de GitHub (60 por hora sin autenticar).',
      reset ? new Date(reset * 1000) : undefined,
    );
  }
  if (!res.ok) throw new GitHubError('unknown', `GitHub respondió con un error (${res.status}).`);

  return { data: (await res.json()) as T, link: res.headers.get('link') };
}

// Solo guardamos los campos que usa la app para no llenar el localStorage
const pickRepo = (r: Repo): Repo => ({
  id: r.id,
  name: r.name,
  html_url: r.html_url,
  description: r.description,
  language: r.language,
  stargazers_count: r.stargazers_count,
  forks_count: r.forks_count,
  fork: r.fork,
  archived: r.archived,
  created_at: r.created_at,
  pushed_at: r.pushed_at,
});

async function fetchFromApi(username: string): Promise<UserData> {
  const user = encodeURIComponent(username);
  const { data: profile } = await getJson<GitHubProfile>(`/users/${user}`);

  const repos: Repo[] = [];
  let hasNext = true;
  for (let page = 1; hasNext && page <= MAX_PAGES; page++) {
    const { data, link } = await getJson<Repo[]>(`/users/${user}/repos?per_page=${PER_PAGE}&page=${page}&sort=pushed`);
    repos.push(...data.map(pickRepo));
    hasNext = link?.includes('rel="next"') ?? false;
  }

  return { profile, repos, truncated: hasNext, fetchedAt: Date.now() };
}

export async function loadUser(username: string, { force = false } = {}): Promise<UserData> {
  const key = CACHE_PREFIX + username.toLowerCase();
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(key) ?? 'null') as UserData | null;
      if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) return cached;
    } catch {
      localStorage.removeItem(key);
    }
  }

  const data = await fetchFromApi(username);
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Almacenamiento lleno o bloqueado: la app funciona igual, solo sin caché
  }
  return data;
}
