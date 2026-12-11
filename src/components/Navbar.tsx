import { Search, UserPlus, User, Shield } from 'lucide-react';
import { EasyWayMark } from './ServiceSymbols';

export type AppPage = 'search' | 'register' | 'profile' | 'admin';

interface NavbarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  isAdmin: boolean;
}

export const Navbar = ({ activePage, onNavigate, isAdmin }: NavbarProps) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo -> opens Find a Worker page */}
        <button
          type="button"
          onClick={() => onNavigate('search')}
          className="flex items-center gap-2.5 text-left shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-teal-800 text-amber-50 flex items-center justify-center shadow-2xs">
            <EasyWayMark className="w-5 h-5 text-amber-50" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-stone-900">
              Easy<span className="text-teal-800">Way</span>
            </span>
          </div>
        </button>

        {/* Primary Page Links */}
        <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
              activePage === 'search'
                ? 'bg-teal-800 text-white shadow-2xs'
                : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Find a Worker</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('register')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
              activePage === 'register'
                ? 'bg-teal-800 text-white shadow-2xs'
                : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Register as a Worker</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                activePage === 'admin'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100/80'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span className="hidden md:inline">Admin</span>
            </button>
          )}
        </nav>

        {/* Top-Right Profile Symbol Only */}
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-label="Profile"
          title="Profile"
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border shrink-0 ${
            activePage === 'profile'
              ? 'bg-teal-800 border-teal-800 text-white shadow-sm ring-4 ring-teal-800/10'
              : 'bg-[#FAF8F5] border-stone-200 text-stone-700 hover:bg-teal-50 hover:border-teal-200 hover:text-teal-900'
          }`}
        >
          <User className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};