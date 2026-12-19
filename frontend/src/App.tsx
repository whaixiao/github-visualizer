import { useEffect, useMemo, useState } from 'react';
import { GitHubError, isValidUsername, loadUser } from './lib/github';
import { languageStats, reposByYear, totals } from './lib/analysis';
import { formatRelative } from './lib/format';
import type { UserData } from './lib/types';
import { SearchBar } from './components/SearchBar';
import { ProfileCard } from './components/ProfileCard';
import { LanguagesChart, YearChart } from './components/Charts';
import { RepoList } from './components/RepoList';

const RECENT_KEY = 'ghv:recent';
const MAX_RECENT = 6;

type Result = { username: string; data?: UserData; error?: GitHubError };

const userFromUrl = () => new URLSearchParams(window.location.search).get('user') ?? '';

function loadRecent(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function Card({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`p-6 rounded-2xl bg-slate-900 border border-slate-800 ${className}`}>
      <h3 className="font-semibold mb-4">{title}</h3>
      {children}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="text-3xl font-bold tabular-nums">{value.toLocaleString('es-ES')}</p>
    </div>
  );
}

export default function App() {
  const [username, setUsername] = useState(userFromUrl);
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [recent, setRecent] = useState<string[]>(loadRecent);
  const [includeForks, setIncludeForks] = useState(false);
  const [language, setLanguage] = useState<string | null>(null);
  const [inputError, setInputError] = useState('');

  useEffect(() => {
    if (!username) return;
    let cancelled = false;
    loadUser(username, { force: reloadToken > 0 }).then(
      (data) => {
        if (cancelled) return;
        setResult({ username, data });
        setRecent((prev) => {
          const next = [data.profile.login, ...prev.filter((n) => n.toLowerCase() !== username.toLowerCase())].slice(0, MAX_RECENT);
          localStorage.setItem(RECENT_KEY, JSON.stringify(next));
          return next;
        });
      },
      (error) => {
        if (cancelled) return;
        setResult({ username, error: error instanceof GitHubError ? error : new GitHubError('unknown', 'Error inesperado.') });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [username, reloadToken]);

  const search = (name: string) => {
    if (!isValidUsername(name)) {
      setInputError('Ese nombre de usuario no es válido en GitHub.');
      return;
    }
    setInputError('');
    setLanguage(null);
    setReloadToken(0);
    setUsername(name);
    // URL compartible: ?user=nombre
    window.history.replaceState(null, '', `?user=${encodeURIComponent(name)}`);
  };

  const loading = Boolean(username) && result?.username !== username;
  const data = !loading ? result?.data : undefined;
  const error = !loading ? result?.error : undefined;

  const repos = useMemo(() => (data ? data.repos.filter((r) => includeForks || !r.fork) : []), [data, includeForks]);
  const stats = useMemo(
    () => ({ languages: languageStats(repos), years: reposByYear(repos), totals: totals(repos) }),
    [repos],
  );

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-10 space-y-6">
        <header className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            GitHub <span className="text-violet-400">Visualizer</span>
          </h1>
          <p className="mt-2 text-slate-400">Lenguajes, repositorios destacados y actividad de cualquier perfil público.</p>
        </header>

        <SearchBar initial={username} recent={recent} loading={loading} onSearch={search} />

        <div aria-live="polite">
          {loading && (
            <div className="space-y-4 animate-pulse" role="status" aria-label="Cargando">
              <div className="h-40 rounded-2xl bg-slate-900" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((i) => <div key={i} className="h-24 rounded-2xl bg-slate-900" />)}
              </div>
              <div className="h-64 rounded-2xl bg-slate-900" />
            </div>
          )}

          {inputError && (
            <div role="alert" className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300">{inputError}</div>
          )}

          {!inputError && error && (
            <div role="alert" className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300">
              {error.message}
              {error.resetAt && ` Podrás volver a buscar ${formatRelative(error.resetAt.getTime())}.`}
            </div>
          )}
        </div>

        {data && (
          <>
            <ProfileCard profile={data.profile} />

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeForks}
                  onChange={(e) => setIncludeForks(e.target.checked)}
                  className="accent-violet-500"
                />
                Incluir forks en las estadísticas
              </label>
              <span>
                Datos de {formatRelative(data.fetchedAt)} ·{' '}
                <button onClick={() => setReloadToken((t) => t + 1)} className="underline hover:text-slate-200">
                  Actualizar
                </button>
              </span>
            </div>

            {data.truncated && (
              <p className="text-sm text-amber-300">
                Este usuario tiene muchos repositorios: se analizan los 500 con actividad más reciente.
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Stat label="Repositorios" value={repos.length} />
              <Stat label="Estrellas" value={stats.totals.stars} />
              <Stat label="Forks recibidos" value={stats.totals.forks} />
              <Stat label="Seguidores" value={data.profile.followers} />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card title="Lenguajes (por nº de repos)">
                <LanguagesChart data={stats.languages} selected={language} onSelect={setLanguage} />
              </Card>
              <Card title="Repositorios creados por año">
                {stats.years.length ? <YearChart data={stats.years} /> : <p className="text-slate-500 text-sm">Sin datos.</p>}
              </Card>
            </div>

            <RepoList repos={repos} language={language} />
          </>
        )}

        {!username && !result && (
          <p className="text-center text-slate-500 pt-10">Busca un usuario para empezar.</p>
        )}
      </main>

      <footer className="py-6 text-center text-xs text-slate-500">
        Datos de la API pública de GitHub ·{' '}
        <a href="https://github.com/whaixiao/github-visualizer" className="underline hover:text-slate-300">Código fuente</a>
      </footer>
    </div>
  );
}
