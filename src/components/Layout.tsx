import React from 'react';
import { useAuth } from '../AuthContext';
import { auth } from '../firebase';
import { LogOut, Sun, Moon } from 'lucide-react';
import { clsx } from 'clsx';
import { useTheme } from '../ThemeContext';

export default function Layout({ children, currentTab, onTabChange }: { children: React.ReactNode, currentTab: string, onTabChange: (tab: string) => void }) {
  const { profile } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans flex flex-col overflow-hidden transition-colors duration-200">
      {/* Top Navigation Bar */}
      <nav className="h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 md:px-6 flex items-center justify-between shrink-0 transition-colors duration-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
          <h1 className="text-xl font-bold tracking-tight">CRMI <span className="text-slate-400 font-medium hidden sm:inline">Shield</span></h1>
        </div>
        <div className="flex items-center gap-3 md:gap-6">
          <div className="hidden md:flex items-center gap-2 bg-green-50 dark:bg-green-900/30 px-3 py-1.5 rounded-full border border-green-200 dark:border-green-800/50">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-semibold text-green-700 dark:text-green-400 uppercase tracking-wider">Anonymity Active</span>
          </div>
          
          <button onClick={toggleTheme} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button 
            onClick={() => onTabChange('create')}
            className="bg-red-600 hover:bg-red-700 text-white px-3 md:px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
          >
            Raise Code Red
          </button>
          
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-white dark:border-slate-800 shadow-sm flex items-center justify-center font-bold text-slate-500 dark:text-slate-300 relative group cursor-pointer shrink-0">
            {profile?.displayName?.charAt(0)?.toUpperCase() || 'U'}
            
            {/* Dropdown Menu on hover */}
            <div className="absolute right-0 top-12 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{profile?.displayName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{profile?.role}</p>
              </div>
              <button
                onClick={() => auth.signOut()}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="h-full max-w-[1200px] mx-auto p-4 md:p-6">
          {children}
        </div>
      </main>

      {/* Bottom Sticky Actions */}
      <footer className="h-12 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 px-4 md:px-6 flex items-center justify-between shrink-0 transition-colors duration-200">
        <div className="flex gap-4 md:gap-6 text-[10px] md:text-xs font-bold uppercase tracking-widest overflow-x-auto whitespace-nowrap hide-scrollbar flex-1 items-center">
          <button 
            onClick={() => onTabChange('feed')} 
            className={clsx("transition-colors", currentTab === 'feed' ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300")}
          >
            Dashboard
          </button>
          <button 
            onClick={() => onTabChange('create')} 
            className={clsx("transition-colors", currentTab === 'create' ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300")}
          >
            Report Issue
          </button>
          {(profile?.role === 'rep' || profile?.role === 'admin') && (
            <button 
              onClick={() => onTabChange('admin')} 
              className={clsx("transition-colors", currentTab === 'admin' ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300")}
            >
              {profile.role === 'admin' ? 'Admin Portal' : 'Rep Portal'}
            </button>
          )}
          <button 
            onClick={() => auth.signOut()} 
            className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors ml-auto sm:ml-4"
          >
            Log Out
          </button>
        </div>
        <div className="hidden sm:block text-[10px] text-slate-400 dark:text-slate-500 ml-4">
          Status: <span className="text-green-500 dark:text-green-400">Online</span>
        </div>
      </footer>
    </div>
  );
}
