import { Link } from 'react-router-dom';

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'Search stays', to: '/search' },
      { label: 'Editorial picks', to: '/search?sort=rating' },
      { label: 'Instant book', to: '/search?instantBook=true' },
    ],
  },
  {
    title: 'Hosting',
    links: [
      { label: 'Become a host', to: '/host/become' },
      { label: 'Host dashboard', to: '/host/dashboard' },
      { label: 'Community standards', to: '/host/become' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Log in', to: '/login' },
      { label: 'Sign up', to: '/register' },
      { label: 'Your trips', to: '/trips' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-ink text-parchment/80">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-10 md:gap-6">
          <div className="col-span-2 md:col-span-3">
            <Link to="/" className="font-display text-3xl text-parchment">
              Stay<span className="text-amber">folio</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-parchment/60">
              A field guide to stays worth writing home about — hosted by people who know
              their city best.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <p className="eyebrow text-parchment/50">{col.title}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-parchment/70 hover:text-amber transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-parchment/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-widest2 text-parchment/40">
            © {new Date().getFullYear()} Stayfolio. Stays with a story.
          </p>
          <div className="flex gap-6 font-mono text-xs uppercase tracking-widest2 text-parchment/40">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Sitemap</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
