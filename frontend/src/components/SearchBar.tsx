import { useState } from 'react';

interface Props {
  initial: string;
  recent: string[];
  loading: boolean;
  onSearch: (username: string) => void;
}

export function SearchBar({ initial, recent, loading, onSearch }: Props) {
  const [value, setValue] = useState(initial);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) onSearch(value.trim());
        }}
        className="flex gap-2"
        role="search"
      >
        <label htmlFor="username" className="sr-only">Usuario de GitHub</label>
        <input
          id="username"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Usuario de GitHub, p. ej. torvalds"
          autoComplete="off"
          spellCheck={false}
          className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 font-semibold transition-colors"
        >
          {loading ? 'Buscando…' : 'Buscar'}
        </button>
      </form>

      {recent.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">Recientes:</span>
          {recent.map((name) => (
            <button
              key={name}
              onClick={() => {
                setValue(name);
                onSearch(name);
              }}
              className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
