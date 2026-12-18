import React, { useState } from 'react';
import {
  Award,
  Bell,
  Calculator,
  Check,
  Crown,
  Flame,
  Gift,
  HelpCircle,
  LayoutDashboard,
  Leaf,
  Menu,
  Moon,
  Sun,
  Target,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { useEco } from '../context/EcoContext';
import { NavSection } from '../types/ecotwin';

const NAV_ITEMS: { id: NavSection; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', icon: LayoutDashboard },
  { id: 'footprint', icon: Calculator },
  { id: 'rewards', icon: Gift },
  { id: 'quiz', icon: HelpCircle },
  { id: 'streaks', icon: Flame },
  { id: 'community', icon: Users },
  { id: 'challenges', icon: Target },
  { id: 'leaderboard', icon: Trophy },
  { id: 'membership', icon: Crown },
  { id: 'profile', icon: User },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    activeSection,
    setActiveSection,
    t,
    language,
    setLanguage,
    theme,
    toggleTheme,
    currentUser,
    users,
    switchDemoUser,
    isCloudMode,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    verificationRequests,
    toastMessage,
    clearToast,
  } = useEco();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const pendingIncomingCount = verificationRequests.filter(
    (r) => r.verifierId === currentUser.uid && (r.status === 'pending' || r.status === 'info_requested'),
  ).length;

  const handleNavClick = (id: NavSection) => {
    setActiveSection(id);
    setMobileNavOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B2E22] dark:bg-[#071F17] text-emerald-50 select-none">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-emerald-900/60 flex items-center justify-between gap-3">
        <button
          onClick={() => handleNavClick('overview')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
            <Leaf className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-lg tracking-tight text-white leading-tight whitespace-nowrap">
              {t.brandName}
            </div>
            <div className="text-[11px] text-emerald-200/80 truncate">{t.brandTagline}</div>
          </div>
        </button>
        <button
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-2 rounded-lg text-emerald-200 hover:bg-emerald-900/60"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary">
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const active = activeSection === id;
          return (
            <button
              key={id}
              onClick={() => handleNavClick(id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium eco-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                active
                  ? 'bg-emerald-500/20 text-white border border-emerald-400/25'
                  : 'text-emerald-100/80 hover:bg-emerald-900/50 hover:text-white border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-300' : 'text-emerald-300/70'}`} />
                <span className="truncate whitespace-nowrap">{t.nav[id]}</span>
              </span>
              {id === 'footprint' && pendingIncomingCount > 0 && (
                <span className="text-xs font-mono-num px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 shrink-0">
                  {pendingIncomingCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active User Summary Footer */}
      <div className="p-4 border-t border-emerald-900/60 bg-emerald-950/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-semibold text-sm flex items-center justify-center shrink-0">
            {currentUser.name
              .split(' ')
              .map((p) => p[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-white truncate">{currentUser.name}</div>
            <div className="text-xs text-emerald-200/80 truncate tabular-nums">
              {currentUser.points.toLocaleString()} pts · {currentUser.carbonCredits.toFixed(1)} cr
            </div>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-emerald-200/75">
          <span>{isCloudMode ? t.common.cloudMode : t.common.demoMode}</span>
          <span>{currentUser.wardNumber}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7FAF8] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen border-r border-emerald-950/20 dark:border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500">ECOTWIN</span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-600">/</span>
              <h1 className="font-display font-semibold text-base sm:text-lg text-slate-900 dark:text-slate-100 truncate">
                {t.nav[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Two-User Demo Account Quick Switcher */}
            <div className="hidden md:flex items-center gap-2">
              <label htmlFor="demo-user-switcher" className="sr-only">
                {t.common.switchUser}
              </label>
              <select
                id="demo-user-switcher"
                value={currentUser.uid}
                onChange={(e) => switchDemoUser(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                title={t.common.switchUser}
              >
                {users.map((u) => (
                  <option key={u.uid} value={u.uid}>
                    {u.name} ({u.wardNumber})
                  </option>
                ))}
              </select>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5">
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap eco-transition ${
                  language === 'en'
                    ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap eco-transition ${
                  language === 'hi'
                    ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 eco-transition"
              aria-label={theme === 'dark' ? t.common.lightMode : t.common.darkMode}
              title={theme === 'dark' ? t.common.lightMode : t.common.darkMode}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 eco-transition relative"
                aria-label={t.common.notifications}
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-mono-num flex items-center justify-center">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-sm font-semibold">{t.common.notifications}</span>
                    {unreadNotificationCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {t.common.markAllRead}
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">{t.common.noNotifications}</div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.linkSection) setActiveSection(n.linkSection);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 eco-transition ${
                            !n.read ? 'bg-emerald-50/60 dark:bg-emerald-950/30' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {n.title}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono-num shrink-0">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Points Indicator */}
            <button
              onClick={() => setActiveSection('rewards')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium whitespace-nowrap shrink-0 eco-transition"
            >
              <Award className="w-3.5 h-3.5" />
              <span className="font-mono-num">{currentUser.points.toLocaleString()} pts</span>
            </button>
          </div>
        </header>

        {/* Mobile Demo Account Switcher Strip */}
        <div className="md:hidden px-4 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {t.common.switchUser}:
          </span>
          <select
            value={currentUser.uid}
            onChange={(e) => switchDemoUser(e.target.value)}
            className="flex-1 h-8 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium"
          >
            {users.map((u) => (
              <option key={u.uid} value={u.uid}>
                {u.name} ({u.points} pts)
              </option>
            ))}
          </select>
        </div>

        {/* Toast Banner */}
        {toastMessage && (
          <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-40">
            <div
              role="status"
              className={`px-4 py-3 rounded-xl border shadow-lg flex items-center justify-between gap-3 text-sm ${
                toastMessage.type === 'error'
                  ? 'bg-red-50 dark:bg-red-950/90 border-red-200 dark:border-red-800 text-red-900 dark:text-red-100'
                  : toastMessage.type === 'info'
                  ? 'bg-slate-900 dark:bg-slate-800 border-slate-700 text-white'
                  : 'bg-emerald-900 dark:bg-emerald-950 border-emerald-700 text-white'
              }`}
            >
              <span>{toastMessage.text}</span>
              <button onClick={clearToast} className="p-1 opacity-75 hover:opacity-100">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
