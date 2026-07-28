import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { auth } from '../firebase';
import { LogOut, Sun, Moon, EyeOff, Eye, LayoutDashboard, MessageSquare, PlusCircle, ShieldCheck, Menu, X, Info, User } from 'lucide-react';
import { clsx } from 'clsx';
import { useTheme } from '../ThemeContext';

export default function Layout({ children, currentTab, onTabChange }: { children: React.ReactNode, currentTab: string, onTabChange: (tab: string) => void }) {
  const { profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [privacyMode, setPrivacyMode] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (privacyMode) {
      document.body.classList.add('privacy-mode');
    } else {
      document.body.classList.remove('privacy-mode');
    }
  }, [privacyMode]);

  const navItems = [
    { id: 'feed', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'chat', label: 'Dept Chat', icon: MessageSquare },
    { id: 'create', label: 'Report Issue', icon: PlusCircle },
    { id: 'about', label: 'About', icon: Info },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  if (profile?.role === 'rep' || profile?.role === 'admin' || profile?.role === 'comm') {
    navItems.push({ id: 'admin', label: profile.role === 'admin' ? 'Admin Portal' : profile.role === 'rep' ? 'Rep Portal' : 'Staff Portal', icon: ShieldCheck });
  }

  const handleNavClick = (id: string) => {
    onTabChange(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-200 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans flex flex-col md:flex-row overflow-hidden transition-colors duration-200 pb-16 md:pb-0">
      
      {/* Mobile Top Bar */}
      <div className="md:hidden h-14 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 flex items-center justify-between shrink-0 z-20 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-teal-600 rounded-md flex items-center justify-center text-white font-bold text-sm">C</div>
          <h1 className="text-lg font-bold tracking-tight">CRMI</h1>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setPrivacyMode(!privacyMode)} 
            className={clsx("p-2 rounded-lg transition-colors", privacyMode ? "skeuo-card-depressed text-green-700 dark:text-green-500" : "skeuo-btn text-slate-700 dark:text-slate-300")}
            title="Toggle Privacy Mode"
          >
            {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button onClick={toggleTheme} className="p-2 rounded-lg skeuo-btn">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => auth.signOut()} className="p-2 rounded-lg skeuo-btn text-red-500 hover:text-red-600">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex inset-y-0 left-0 z-10 skeuo-card flex-col transition-transform duration-300 ease-in-out w-64 shrink-0">
        <div className="flex h-16 items-center px-6 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold mr-3">C</div>
          <h1 className="text-xl font-bold tracking-tight">CRMI <span className="text-slate-400 font-medium">Shield</span></h1>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={clsx(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-colors",
                  isActive 
                    ? "skeuo-card-depressed text-teal-800 dark:text-teal-400" 
                    : "skeuo-btn text-slate-700"
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            )
          })}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-4">
          <button 
            onClick={() => setPrivacyMode(!privacyMode)}
            className={clsx(
              "w-full flex items-center justify-between px-4 py-2 rounded-lg border transition-colors text-sm font-semibold",
              privacyMode 
                ? "skeuo-card-depressed text-green-700" 
                : "skeuo-btn text-slate-700"
            )}
          >
            <span className="flex items-center gap-2">
              {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              Privacy Mode
            </span>
            <div className={clsx("w-8 h-4 rounded-full relative transition-colors shadow-inner flex items-center px-0.5", privacyMode ? "bg-slate-300 dark:bg-slate-700" : "bg-slate-300 dark:bg-slate-600")}>
              <div className={clsx("w-3 h-3 rounded-full transition-transform shadow-md border border-slate-200", privacyMode ? "translate-x-4 skeuo-led-green" : "translate-x-0 bg-slate-100")}></div>
            </div>
          </button>

          <div className="flex items-center justify-between px-2">
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Theme</span>
            <button onClick={toggleTheme} className="p-1.5 rounded-md skeuo-btn transition-colors">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3 px-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-500 dark:text-slate-300 shrink-0 text-xl">
                {profile?.avatarEmoji || profile?.displayName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate sensitive">{profile?.displayName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize sensitive">{profile?.role}</p>
              </div>
            </div>
            
            <button
              onClick={() => auth.signOut()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold skeuo-btn-danger rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-[calc(100vh-3.5rem-4rem)] md:h-screen overflow-hidden relative z-0 bg-slate-200/60 dark:bg-slate-900/50">
        <div className="flex-1 overflow-auto">
          <div className="h-full max-w-5xl mx-auto p-4 md:p-8 pb-6 md:pb-8">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 z-50 flex items-center justify-around px-2 pb-safe shadow-[0_-4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_12px_rgba(0,0,0,0.5)]">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={clsx(
                "flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors",
                isActive ? "text-teal-600 dark:text-teal-400" : "text-slate-500 dark:text-slate-400"
              )}
            >
              <Icon className={clsx("w-5 h-5", isActive && "fill-teal-100 dark:fill-teal-900/50")} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  );
}
