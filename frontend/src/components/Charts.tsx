import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { LanguageStat } from '../lib/analysis';
import { languageColor } from '../lib/colors';

const tooltipStyle = {
  contentStyle: { background: '#0f172a', border: '1px solid #334155', borderRadius: 8 },
  itemStyle: { color: '#e2e8f0' },
  labelStyle: { color: '#94a3b8' },
};

interface LanguagesProps {
  data: LanguageStat[];
  selected: string | null;
  onSelect: (language: string | null) => void;
}

export function LanguagesChart({ data, selected, onSelect }: LanguagesProps) {
  if (data.length === 0) return <p className="text-slate-500 text-sm">Sin lenguajes detectados.</p>;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="w-48 h-48 shrink-0" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="count" nameKey="name" innerRadius="60%" outerRadius="100%" paddingAngle={2} stroke="none">
              {data.map((d) => (
                <Cell key={d.name} fill={languageColor(d.name)} opacity={!selected || selected === d.name ? 1 : 0.25} />
              ))}
            </Pie>
            <Tooltip {...tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* La leyenda es también un filtro accesible por teclado */}
      <ul className="flex-1 w-full space-y-1">
        {data.map((d) => {
          const isOthers = d.name === 'Otros';
          const active = selected === d.name;
          return (
            <li key={d.name}>
              <button
                disabled={isOthers}
                onClick={() => onSelect(active ? null : d.name)}
                aria-pressed={active}
                className={`w-full flex items-center gap-3 px-2 py-1.5 rounded-lg text-sm text-left transition-colors ${
                  active ? 'bg-slate-800' : isOthers ? '' : 'hover:bg-slate-800/60'
                }`}
              >
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: languageColor(d.name) }} />
                <span className="flex-1 truncate">{d.name}</span>
                <span className="text-slate-400 tabular-nums">{d.count} · {d.percent}%</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function YearChart({ data }: { data: { year: string; repos: number }[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="year" stroke="#64748b" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis stroke="#64748b" tickLine={false} axisLine={false} allowDecimals={false} fontSize={12} width={30} />
          <Tooltip {...tooltipStyle} cursor={{ fill: '#1e293b' }} />
          <Bar dataKey="repos" name="Repos creados" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
