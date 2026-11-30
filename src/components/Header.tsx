import { useState } from 'react';
import { useTheme } from '../hooks/useTheme';
import { useBookmarks } from '../hooks/useBookmarks';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { AppUser } from '../types';

interface HeaderProps {
  user: AppUser | null;
  onReset: () => void;
  onShowBookmarks: () => void;
}

export function Header({ user, onReset, onShowBookmarks }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { bookmarkedTemplateIds } = useBookmarks();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-morphism transition-colors duration-300 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16">
        <div className="flex justify-between items-center h-full">
          <button
            onClick={onReset}
            className="flex items-center gap-2 group p-1.5 -ml-1.5 rounded-xl hover:bg-slate-50 transition-all"
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-100 dark:shadow-none bg-indigo-950 group-hover:bg-black dark:bg-white dark:group-hover:bg-indigo-200 transition-colors">
              <i className="fa-solid fa-file-medical text-white dark:text-indigo-950 text-sm leading-none"></i>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-indigo-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-800 transition-all"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <i className="fa-solid fa-moon"></i>
              ) : (
                <i className="fa-solid fa-sun"></i>
              )}
            </button>

            <button
              onClick={onShowBookmarks}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-600 hover:text-indigo-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-indigo-400 dark:hover:bg-slate-800 transition-all"
              title="My Bookmarks"
            >
              <i className="fa-solid fa-bookmark"></i>
              {bookmarkedTemplateIds.size > 0 && (
                <span className="text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 px-1.5 py-0.5 rounded-md">
                  {bookmarkedTemplateIds.size}
                </span>
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                onBlur={() => setTimeout(() => setIsMenuOpen(false), 150)}
                className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-indigo-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-800 transition-all"
              >
                 <i className="fa-solid fa-user"></i>
              </button>
              {isMenuOpen && (
                <div
                  className="absolute right-0 mt-3 w-64 origin-top-right z-50 animate-in fade-in-25 slide-in-from-top-2"
                >
                    <div className="absolute -top-2 right-4 w-0 h-0 border-8 border-transparent border-b-slate-200 dark:border-b-slate-700"></div>
                    <div className="absolute -top-[9px] right-4 w-0 h-0 border-8 border-transparent border-b-white dark:border-b-slate-800"></div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                        {user && (
                            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                            {user.displayName && <p className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">{user.displayName}</p>}
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                            {user.role && (
                                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700/50 flex items-center gap-4">
                                    <div>
                                        <p className="text-[9px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">Role</p>
                                        <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200">{user.role}</p>
                                    </div>
                                    {user.specialty && user.specialty !== 'N/A' && (
                                        <div className="border-l border-slate-200 dark:border-slate-700/50 pl-4">
                                            <p className="text-[9px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">Specialty</p>
                                            <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200">{user.specialty}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                            </div>
                        )}
                        <div className="p-2 bg-slate-50 dark:bg-slate-900 flex justify-end">
                            <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={handleSignOut}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-red-500 bg-red-100 dark:text-red-400 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-900/70 transition-colors"
                            >
                            <i className="fa-solid fa-right-from-bracket text-[10px]"></i>
                            <span>Sign Out</span>
                            </button>
                        </div>
                    </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
