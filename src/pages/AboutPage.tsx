import { Link } from 'react-router-dom';

const STACK = [
  { name: 'MongoDB', role: 'Document database for users, profiles, and activities' },
  { name: 'Express', role: 'REST API routing, auth middleware, and PATCH profile endpoints' },
  { name: 'React & TypeScript', role: 'Context state, protected routes, and responsive UI' },
  { name: 'Node.js', role: 'Backend runtime and API services' },
];

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-slate-100"
      >
        ← Back to Home
      </Link>

      <section className="space-y-4 rounded-lg border border-slate-800 bg-slate-900/50 p-6">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-sky-400">
            Portfolio Project
          </p>
          <h1 className="text-2xl font-bold text-slate-100">About This App</h1>
          <p className="text-sm leading-relaxed text-slate-300">
            This activity tracker was built as part of my developer portfolio using the{' '}
            <strong className="font-semibold text-slate-100">MERN stack</strong>{' '}
            (MongoDB, Express, React, and Node.js). It demonstrates end-to-end
            authentication, persistent session state, profile editing, and activity
            management.
          </p>
        </div>

        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          {STACK.map((item) => (
            <div
              key={item.name}
              className="rounded-lg border border-slate-800 bg-slate-950/60 p-4"
            >
              <h2 className="text-sm font-semibold text-slate-100">{item.name}</h2>
              <p className="mt-1 text-xs text-slate-400">{item.role}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}