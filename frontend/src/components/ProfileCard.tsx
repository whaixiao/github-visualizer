import type { GitHubProfile } from '../lib/types';

export function ProfileCard({ profile }: { profile: GitHubProfile }) {
  const since = new Date(profile.created_at).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const blog = profile.blog && (profile.blog.startsWith('http') ? profile.blog : `https://${profile.blog}`);

  return (
    <section className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-6 rounded-2xl bg-slate-900 border border-slate-800">
      <img src={profile.avatar_url} alt="" className="w-28 h-28 rounded-full ring-4 ring-slate-800" />
      <div className="text-center sm:text-left min-w-0">
        <h2 className="text-2xl font-bold">{profile.name ?? profile.login}</h2>
        <a href={profile.html_url} target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:underline">
          @{profile.login}
        </a>
        {profile.bio && <p className="mt-3 text-slate-300">{profile.bio}</p>}
        <ul className="mt-3 flex flex-wrap justify-center sm:justify-start gap-x-4 gap-y-1 text-sm text-slate-400">
          {profile.location && <li>📍 {profile.location}</li>}
          {profile.company && <li>🏢 {profile.company}</li>}
          {blog && (
            <li>
              🔗{' '}
              <a href={blog} target="_blank" rel="noopener noreferrer" className="hover:text-slate-200 underline">
                {profile.blog}
              </a>
            </li>
          )}
          <li>📅 En GitHub desde {since}</li>
          <li>
            👥 {profile.followers.toLocaleString('es-ES')} seguidores · {profile.following.toLocaleString('es-ES')} siguiendo
          </li>
        </ul>
      </div>
    </section>
  );
}
