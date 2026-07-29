import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function ComingSoon({ label }: { label: string }) {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
      <p className="eyebrow mb-4">Next issue</p>
      <h1 className="font-display text-4xl md:text-5xl text-ink max-w-lg">{label}</h1>
      <p className="text-ink/60 mt-4 max-w-sm">
        This page is still being written. Check back soon — or head back to keep exploring.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest2 text-teal hover:text-amber transition-colors"
      >
        <ArrowLeft size={14} /> Back home
      </Link>
    </div>
  );
}
