import { useState } from 'react';
import { sortRepos, type SortKey } from '../lib/analysis';
import { languageColor } from '../lib/colors';
import { formatRelative } from '../lib/format';
import type { Repo } from '../lib/types';

const PAGE = 8;

export function RepoList({ repos, language }: { repos: Repo[]; language: string | null }) {
  const [sort, setSort] = useState<SortKey>('stars');
  const [limit, setLimit] = useState(PAGE);

  const filtered = language ? repos.filter((r) => r.language === language) : repos;
  const sorted = sortRepos(filtered, sort);

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="font-semibold">
          Repositorios {language && <span className="text-violet-400">· {language}</span>}
          <span className="ml-2 text-sm text-slate-500 font-normal">({filtered.length})</span>
        </h3>
        <label className="text-sm text-slate-400 flex items-center gap-2">
          Ordenar por
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="bg-slate-800 border border-slate-700 rounded-md px-2 py-1 text-slate-200"
          >
            <option value="stars">Estrellas</option>
            <option value="forks">Forks</option>
            <option value="updated">Actividad reciente</option>
          </select>
        </label>
      </div>

      {sorted.length === 0 ? (
        <p className="text-slate-500 text-sm">No hay repositorios que mostrar.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {sorted.slice(0, limit).map((repo) => (
            <li key={repo.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 transition-colors flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-violet-300 hover:underline break-all">
                  {repo.name}
                </a>
                <span className="flex gap-1 shrink-0">
                  {repo.fork && <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">fork</span>}
                  {repo.archived && <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400">archivado</span>}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-400 line-clamp-2 flex-1">{repo.description ?? 'Sin descripción'}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                {repo.language && (
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: languageColor(repo.language) }} />
                    {repo.language}
                  </span>
                )}
                <span title="Estrellas">⭐ {repo.stargazers_count.toLocaleString('es-ES')}</span>
                <span title="Forks">🍴 {repo.forks_count.toLocaleString('es-ES')}</span>
                <span>Actualizado {formatRelative(Date.parse(repo.pushed_at))}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {sorted.length > limit && (
        <button
          onClick={() => setLimit((l) => l + PAGE)}
          className="mt-4 w-full py-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-sm transition-colors"
        >
          Ver más ({sorted.length - limit} restantes)
        </button>
      )}
    </div>
  );
}
