import React from 'react';
import {
  ArrowRight,
  Award,
  Calculator,
  CheckCircle2,
  Flame,
  Gift,
  Leaf,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEco } from '../context/EcoContext';
import { HERO_COMMUNITY_IMAGE } from '../data/seedData';
import { NavSection } from '../types/ecotwin';

export function OverviewSection() {
  const {
    t,
    currentUser,
    users,
    communities,
    currentStreak,
    activities,
    verificationRequests,
    monthlySeries,
    setActiveSection,
  } = useEco();

  const sortedUsers = [...users].sort((a, b) => b.points - a.points);
  const individualRank = sortedUsers.findIndex((u) => u.uid === currentUser.uid) + 1;

  const sortedCommunities = [...communities].sort((a, b) => b.totalCredits - a.totalCredits);
  const userCommunity = communities.find((c) => c.id === currentUser.communityId) || communities[0];
  const communityRank = sortedCommunities.findIndex((c) => c.id === userCommunity?.id) + 1;

  const pendingReviews = verificationRequests.filter(
    (r) => r.verifierId === currentUser.uid && (r.status === 'pending' || r.status === 'info_requested'),
  ).length;

  const userActivities = activities
    .filter((a) => a.userId === currentUser.uid || a.verifierId === currentUser.uid)
    .slice(0, 5);

  const journeyTargets: NavSection[] = [
    'footprint',
    'footprint',
    'footprint',
    'overview',
    'rewards',
    'leaderboard',
  ];

  const breakdownData = [
    { name: 'Electricity', value: currentUser.emissionBreakdown.electricity },
    { name: 'Transport', value: currentUser.emissionBreakdown.transport },
    { name: 'Diet', value: currentUser.emissionBreakdown.diet },
    { name: 'Waste', value: currentUser.emissionBreakdown.waste },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Impact Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0B2E22]">
        <img
          src={HERO_COMMUNITY_IMAGE}
          alt="Sustainable neighborhood with rooftop solar and cycling paths"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative bg-gradient-to-r from-[#072118]/95 via-[#0B2E22]/85 to-[#0B2E22]/60 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="text-xs font-medium text-emerald-300">
              {currentUser.city} · {currentUser.wardNumber} · {userCommunity?.name}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {t.overview.title}
            </h2>
            <p className="text-sm text-emerald-100/85 leading-relaxed">{t.overview.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => setActiveSection('footprint')}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center gap-2 whitespace-nowrap eco-transition"
            >
              <Leaf className="w-4 h-4" />
              <span>{t.overview.logActivityBtn}</span>
            </button>
            <button
              onClick={() => setActiveSection('rewards')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-medium text-sm flex items-center gap-2 whitespace-nowrap eco-transition"
            >
              <Gift className="w-4 h-4" />
              <span>{t.overview.redeemRewardsBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.overview.carbonScoreLabel}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
            {currentUser.carbonScore}
            <span className="text-sm font-normal text-slate-400">/100</span>
          </div>
          <div className="mt-1 text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
            {currentUser.monthlyEmissionsKg} kg CO₂e / mo
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.overview.carbonCreditsLabel}</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
            {currentUser.carbonCredits.toFixed(1)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {currentUser.points.toLocaleString()} {t.common.points}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.overview.currentStreakLabel}</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
            {currentStreak.currentStreak}{' '}
            <span className="text-sm font-normal text-slate-400">{t.common.days}</span>
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Best: {currentStreak.longestStreak} {t.common.days}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.overview.individualRankLabel}</span>
            <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
            #{individualRank}
            <span className="text-sm font-normal text-slate-400"> / {users.length}</span>
          </div>
          <button
            onClick={() => setActiveSection('leaderboard')}
            className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            {t.nav.leaderboard}
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.overview.communityRankLabel}</span>
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
            #{communityRank}
            <span className="text-sm font-normal text-slate-400"> / {communities.length}</span>
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
            {userCommunity?.name}
          </div>
        </div>
      </section>

      {/* End-to-End Carbon Dividend Flow Strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {t.overview.journeyTitle}
          </h3>
          {pendingReviews > 0 && (
            <button
              onClick={() => setActiveSection('footprint')}
              className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
            >
              {pendingReviews} peer review(s) waiting for {currentUser.name} →
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {t.overview.journeySteps.map((step, idx) => (
            <button
              key={step}
              onClick={() => setActiveSection(journeyTargets[idx])}
              className="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200 dark:border-slate-700/80 eco-transition"
            >
              <div className="text-[11px] font-mono-num text-emerald-700 dark:text-emerald-400 font-semibold">
                0{idx + 1}
              </div>
              <div className="mt-1 text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug">
                {step}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.overview.monthlyEmissionsTitle}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">kg CO₂e / month</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="emissionsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748b" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#64748b" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="offsetGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" strokeOpacity={0.3} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="emissionsKg"
                  name="Emissions (kg CO₂e)"
                  stroke="#64748b"
                  strokeWidth={2}
                  fill="url(#emissionsGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="offsetKg"
                  name="Verified Offset (kg CO₂e)"
                  stroke="#16a34a"
                  strokeWidth={2.5}
                  fill="url(#offsetGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
            {t.footprint.categoryBreakdown}
          </h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdownData} layout="vertical" margin={{ top: 0, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" strokeOpacity={0.25} />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis dataKey="name" type="category" width={72} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="value" name="kg CO₂e" fill="#15803d" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <button
            onClick={() => setActiveSection('footprint')}
            className="mt-auto pt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>{t.overview.calculateFootprintBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Recent Activities & Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.overview.recentActivitiesTitle}
            </h3>
            <button
              onClick={() => setActiveSection('footprint')}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {userActivities.map((act) => (
              <div key={act.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {act.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {act.userName} · {act.wardNumber} · {act.estimatedCo2SavedKg} kg CO₂e saved
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono-num text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    +{act.creditsPending} cr
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {act.status === 'approved'
                      ? t.common.approved
                      : act.status === 'rejected'
                      ? t.common.rejected
                      : act.status === 'needs_info'
                      ? t.common.needsInfo
                      : t.common.pending}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {t.overview.quickActionsTitle}
          </h3>
          <button
            onClick={() => setActiveSection('footprint')}
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between text-left eco-transition"
          >
            <span className="text-sm font-medium">{t.overview.logActivityBtn}</span>
            <ArrowRight className="w-4 h-4 text-emerald-600" />
          </button>
          <button
            onClick={() => setActiveSection('footprint')}
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between text-left eco-transition"
          >
            <span className="text-sm font-medium">
              {t.overview.verifyPeersBtn} ({pendingReviews})
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </button>
          <button
            onClick={() => setActiveSection('quiz')}
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between text-left eco-transition"
          >
            <span className="text-sm font-medium">{t.nav.quiz}</span>
            <ArrowRight className="w-4 h-4 text-emerald-600" />
          </button>
          <button
            onClick={() => setActiveSection('challenges')}
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between text-left eco-transition"
          >
            <span className="text-sm font-medium">{t.nav.challenges}</span>
            <ArrowRight className="w-4 h-4 text-emerald-600" />
          </button>
        </div>
      </section>
    </div>
  );
}
