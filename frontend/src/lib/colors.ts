// Colores oficiales de GitHub (linguist) para los lenguajes más comunes
const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C#': '#178600',
  'C++': '#f34b7d',
  C: '#555555',
  Go: '#00ADD8',
  Rust: '#dea584',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  Dart: '#00B4AB',
  HTML: '#e34c26',
  CSS: '#663399',
  Shell: '#89e051',
  Vue: '#41b883',
  'Jupyter Notebook': '#DA5B0B',
  Otros: '#64748b',
};

const FALLBACK = ['#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#60a5fa', '#f87171'];

export function languageColor(name: string): string {
  if (LANGUAGE_COLORS[name]) return LANGUAGE_COLORS[name];
  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0);
  return FALLBACK[hash % FALLBACK.length];
}
