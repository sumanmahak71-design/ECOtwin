import React, { useState } from 'react';
import { Award, CheckCircle2, LogIn, LogOut, RotateCcw, Shield, UserPlus } from 'lucide-react';
import { useEco } from '../context/EcoContext';

type AuthTab = 'signin' | 'signup' | 'forgot';

export function ProfileSection() {
  const {
    t,
    language,
    setLanguage,
    theme,
    toggleTheme,
    currentUser,
    users,
    firebaseUser,
    isCloudMode,
    switchDemoUser,
    signInDemo,
    signUpDemo,
    resetPasswordDemo,
    signInWithGoogle,
    signOutAccount,
    updateUserProfile,
    resetDemoState,
    transactions,
  } = useEco();

  const [authTab, setAuthTab] = useState<AuthTab>('signin');
  const [authFeedback, setAuthFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Sign in form
  const [loginEmail, setLoginEmail] = useState('priya.nair@ecotwin.demo');
  const [loginPassword, setLoginPassword] = useState('eco123');

  // Sign up form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regCity, setRegCity] = useState('Bengaluru');
  const [regState, setRegState] = useState('Karnataka');
  const [regWard, setRegWard] = useState('Ward 14');

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState('');

  // Profile edit state
  const [editName, setEditName] = useState(currentUser.name);
  const [editCity, setEditCity] = useState(currentUser.city);
  const [editState, setEditState] = useState(currentUser.state);
  const [editWard, setEditWard] = useState(currentUser.wardNumber);

  // Sync form fields when active user changes
  React.useEffect(() => {
    setEditName(currentUser.name);
    setEditCity(currentUser.city);
    setEditState(currentUser.state);
    setEditWard(currentUser.wardNumber);
  }, [currentUser.uid]);

  const userTransactions = transactions.filter((tx) => tx.userId === currentUser.uid).slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t.profile.title}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.profile.subtitle}</p>
      </div>

      {/* Mode & Google Auth Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {t.profile.accountMode}
          </div>
          <div className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-600" />
            <span>
              {isCloudMode
                ? `Firebase Cloud Sync Active (${firebaseUser?.email})`
                : `Demo Sandbox Mode (${currentUser.name} · Persistent Browser Storage)`}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Sign in with Google for live Firebase Firestore sync, or switch between demo accounts below to test two-user verification.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          {firebaseUser ? (
            <button
              onClick={signOutAccount}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.profile.signOut}</span>
            </button>
          ) : (
            <button
              onClick={signInWithGoogle}
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.profile.googleSignIn}</span>
            </button>
          )}
          <button
            onClick={resetDemoState}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.common.resetDemo}</span>
          </button>
        </div>
      </div>

      {/* Quick Multi-User Switcher + Profile Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Edit Profile */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUserProfile({
              name: editName,
              city: editCity,
              state: editState,
              wardNumber: editWard,
            });
          }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-[#0B2E22] text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
              {currentUser.name
                .split(' ')
                .map((p) => p[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {t.profile.editProfile}
              </h3>
              <div className="text-xs text-slate-500">{currentUser.email}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.common.city}</label>
              <input
                type="text"
                required
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">State</label>
              <input
                type="text"
                required
                value={editState}
                onChange={(e) => setEditState(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.common.ward}</label>
              <input
                type="text"
                required
                value={editWard}
                onChange={(e) => setEditWard(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
          >
            {t.common.save}
          </button>
        </form>

        {/* Preferences: Language, Theme, Notifications */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {t.profile.preferences}
          </h3>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Interface Language</div>
              <div className="text-xs text-slate-500">Full English / Hindi translation across all sections</div>
            </div>
            <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded text-xs font-semibold ${
                  language === 'en' ? 'bg-white dark:bg-slate-900 text-emerald-700' : 'text-slate-500'
                }`}
              >
                {t.common.english}
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-3 py-1 rounded text-xs font-semibold ${
                  language === 'hi' ? 'bg-white dark:bg-slate-900 text-emerald-700' : 'text-slate-500'
                }`}
              >
                {t.common.hindi}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Appearance Theme</div>
              <div className="text-xs text-slate-500">Switch between crisp Light and Dark modes</div>
            </div>
            <button
              onClick={toggleTheme}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? t.common.darkMode : t.common.lightMode}
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span>Notify me when peer verification requests arrive or complete</span>
              <input
                type="checkbox"
                checked={currentUser.notifyVerifications}
                onChange={(e) => updateUserProfile({ notifyVerifications: e.target.checked })}
              />
            </label>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span>Notify me about weekly EcoQuiz & challenge milestones</span>
              <input
                type="checkbox"
                checked={currentUser.notifyChallenges}
                onChange={(e) => updateUserProfile({ notifyChallenges: e.target.checked })}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Multi-Account Switcher + Sign In / Sign Up / Forgot Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {t.profile.demoAuthTitle}
          </h3>

          <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
            {(
              [
                ['signin', t.profile.signInTab],
                ['signup', t.profile.signUpTab],
                ['forgot', t.profile.forgotTab],
              ] as [AuthTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => {
                  setAuthTab(id);
                  setAuthFeedback(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  authTab === id
                    ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {authFeedback && (
            <div
              className={`p-3 rounded-lg text-xs ${
                authFeedback.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                  : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200'
              }`}
            >
              {authFeedback.text}
            </div>
          )}

          {authTab === 'signin' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = signInDemo(loginEmail, loginPassword);
                setAuthFeedback({ ok: res.ok, text: res.message });
              }}
              className="space-y-3"
            >
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Email"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password (demo default: eco123)"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
              >
                {t.profile.signInTab}
              </button>
            </form>
          )}

          {authTab === 'signup' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = signUpDemo({
                  name: regName,
                  email: regEmail,
                  password: regPassword,
                  city: regCity,
                  state: regState,
                  wardNumber: regWard,
                });
                setAuthFeedback({ ok: res.ok, text: res.message });
                if (res.ok) {
                  setRegName('');
                  setRegEmail('');
                  setRegPassword('');
                }
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Full Name"
                  className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Email Address"
                  className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Password"
                  className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <input
                  type="text"
                  required
                  value={regCity}
                  onChange={(e) => setRegCity(e.target.value)}
                  placeholder="City"
                  className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <input
                  type="text"
                  required
                  value={regState}
                  onChange={(e) => setRegState(e.target.value)}
                  placeholder="State"
                  className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <input
                  type="text"
                  required
                  value={regWard}
                  onChange={(e) => setRegWard(e.target.value)}
                  placeholder="Ward Number"
                  className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{t.profile.signUpTab}</span>
              </button>
            </form>
          )}

          {authTab === 'forgot' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = resetPasswordDemo(forgotEmail);
                setAuthFeedback({ ok: res.ok, text: res.message });
              }}
              className="space-y-3"
            >
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="Enter your demo account email"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
              >
                Reset Demo Password
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-medium text-slate-500 mb-2">
              Quick Switch Registered Accounts
            </div>
            <div className="flex flex-wrap gap-2">
              {users.map((u) => (
                <button
                  key={u.uid}
                  onClick={() => switchDemoUser(u.uid)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                    u.uid === currentUser.uid
                      ? 'bg-emerald-700 border-emerald-700 text-white'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {u.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Achievements & Ledger */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>{t.profile.achievements}</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentUser.achievements.map((ach) => (
                <div
                  key={ach}
                  className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 flex items-center gap-2 text-xs font-semibold text-emerald-900 dark:text-emerald-100"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{ach}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-semibold text-slate-500 mb-2">Recent Carbon Credit Ledger</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {userTransactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between text-xs gap-2">
                  <span className="text-slate-700 dark:text-slate-300 truncate">{tx.description}</span>
                  <span
                    className={`font-mono-num font-semibold shrink-0 ${
                      tx.amountPoints >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-600'
                    }`}
                  >
                    {tx.amountPoints >= 0 ? `+${tx.amountPoints}` : tx.amountPoints} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
