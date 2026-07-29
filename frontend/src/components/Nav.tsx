import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Heart, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function Nav() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-parchment/90 backdrop-blur-sm border-b hairline">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
        <Link to="/" className="font-display text-2xl tracking-tight text-ink">
          Stay<span className="text-amber">folio</span>
        </Link>

        <nav className="hidden md:flex items-center gap-10 font-mono text-xs uppercase tracking-widest2">
          <Link to="/search" className="hover:text-amber transition-colors">Explore</Link>
          <Link to="/host/become" className="hover:text-amber transition-colors">Host your home</Link>
        </nav>

        <div className="hidden md:flex items-center gap-6">
          {user ? (
            <>
              <Link to="/wishlist" className="focus-ring rounded-full p-2 hover:bg-clay/50 transition-colors" aria-label="Wishlist">
                <Heart size={18} />
              </Link>
              <button
                onClick={() => navigate(user.role === 'admin' ? '/admin' : user.role === 'host' ? '/host/dashboard' : '/trips')}
                className="flex items-center gap-2 border hairline rounded-full pl-1 pr-4 py-1 hover:shadow-sm transition-shadow focus-ring"
              >
                <span className="w-8 h-8 rounded-full bg-teal text-parchment flex items-center justify-center overflow-hidden">
                  {user.avatar?.url ? (
                    <img src={user.avatar.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon size={16} />
                  )}
                </span>
                <span className="text-sm">{user.firstName}</span>
              </button>
              <button onClick={() => logout()} className="text-sm font-mono uppercase tracking-widest2 hover:text-amber transition-colors">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-mono uppercase tracking-widest2 hover:text-amber transition-colors">
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-ink text-parchment text-sm font-mono uppercase tracking-widest2 px-5 py-2.5 rounded-full hover:bg-pine transition-colors focus-ring"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden focus-ring" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t hairline bg-parchment px-6 py-6 flex flex-col gap-4 font-mono text-sm uppercase tracking-widest2">
          <Link to="/search" onClick={() => setOpen(false)}>Explore</Link>
          <Link to="/host/become" onClick={() => setOpen(false)}>Host your home</Link>
          {user ? (
            <>
              <Link to="/trips" onClick={() => setOpen(false)}>Trips</Link>
              <button onClick={() => { logout(); setOpen(false); }} className="text-left">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)}>Log in</Link>
              <Link to="/register" onClick={() => setOpen(false)}>Sign up</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
