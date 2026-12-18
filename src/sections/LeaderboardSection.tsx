import React, { useState } from 'react';
import { Award, Trophy, Users } from 'lucide-react';
import { useEco } from '../context/EcoContext';

type ScopeTab = 'individuals' | 'communities';
type TimeFilter = 'weekly' | 'monthly' | 'yearly' | 'all_time';

export function LeaderboardSection() {
  const { t, currentUser, users, communities } = useEco();
  const [scope, setScope] = useState<ScopeTab>('individuals');
  const [timeframe, setTimeframe] = useState<TimeFilter>('all_time');

  const multiplierByTime: Record<TimeFilter, number> = {
    weekly: 0.25,
    monthly: 0.65,
    yearly: 0.9,
    all_time: 1,
  };
  const mult = multiplierByTime[timeframe];

  const rankedUsers = [...users]
    .map((u) => ({
      ...u,
      displayPoints: Math.round(u.points * mult),
      displayCredits: Number((u.carbonCredits * mult).toFixed(1)),
    }))
    .sort((a, b) => b.displayPoints - a.displayPoints);

  const rankedCommunities = [...communities]
    .map((c) => ({
      ...c,
      displayCredits: Number((c.totalCredits * mult).toFixed(1)),
      displayCo2: Math.round(c.totalCo2SavedKg * mult),
    }))
    .sort((a, b) => b.displayCredits - a.displayCredits);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.leaderboard.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.leaderboard.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {/* Scope Segmented Switch */}
          <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <button
              onClick={() => setScope('individuals')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 eco-transition ${
                scope === 'individuals'
                  ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" /> {t.leaderboard.individuals}
            </button>
            <button
              onClick={() => setScope('communities')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 eco-transition ${
                scope === 'communities'
                  ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Users className="w-3.5 h-3.5" /> {t.leaderboard.communities}
            </button>
          </div>

          {/* Timeframe Filter */}
          <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            {(
              [
                ['weekly', 'Weekly'],
                ['monthly', 'Monthly'],
                ['yearly', 'Yearly'],
                ['all_time', 'All-Time'],
              ] as [TimeFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTimeframe(id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap eco-transition ${
                  timeframe === id
                    ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Rankings Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          {scope === 'individuals' ? (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-xs text-slate-500">
                <tr>
                  <th className="py-3.5 px-5 font-semibold">{t.leaderboard.rank}</th>
                  <th className="py-3.5 px-5 font-semibold">{t.leaderboard.name}</th>
                  <th className="py-3.5 px-5 font-semibold">{t.common.city} / {t.common.ward}</th>
                  <th className="py-3.5 px-5 font-semibold text-right">{t.leaderboard.verifiedCredits}</th>
                  <th className="py-3.5 px-5 font-semibold text-right">{t.leaderboard.points}</th>
                  <th className="py-3.5 px-5 font-semibold text-right">{t.leaderboard.achievements}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rankedUsers.map((u, idx) => {
                  const isMe = u.uid === currentUser.uid;
                  return (
                    <tr
                      key={u.uid}
                      className={
                        isMe
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }
                    >
                      <td className="py-3.5 px-5 font-mono-num font-bold text-slate-900 dark:text-white">
                        #{idx + 1}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-slate-100">
                        {u.name} {isMe && <span className="text-xs text-emerald-700 dark:text-emerald-400">(You)</span>}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-500">
                        {u.city} · {u.wardNumber}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num font-semibold text-emerald-700 dark:text-emerald-400">
                        {u.displayCredits.toFixed(1)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num font-semibold">
                        {u.displayPoints.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num text-xs text-slate-600 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-amber-500" />
                          {u.achievements.length}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-xs text-slate-500">
                <tr>
                  <th className="py-3.5 px-5 font-semibold">{t.leaderboard.rank}</th>
                  <th className="py-3.5 px-5 font-semibold">Community</th>
                  <th className="py-3.5 px-5 font-semibold">{t.common.city} / {t.common.ward}</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Members</th>
                  <th className="py-3.5 px-5 font-semibold text-right">{t.leaderboard.verifiedCredits}</th>
                  <th className="py-3.5 px-5 font-semibold text-right">{t.common.co2Saved}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rankedCommunities.map((c, idx) => {
                  const isMyComm = c.id === currentUser.communityId;
                  return (
                    <tr
                      key={c.id}
                      className={
                        isMyComm
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }
                    >
                      <td className="py-3.5 px-5 font-mono-num font-bold text-slate-900 dark:text-white">
                        #{idx + 1}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-slate-100">
                        {c.name} {isMyComm && <span className="text-xs text-emerald-700 dark:text-emerald-400">(Yours)</span>}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-500">
                        {c.city} · {c.wardNumber}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num">{c.memberCount}</td>
                      <td className="py-3.5 px-5 text-right font-mono-num font-semibold text-emerald-700 dark:text-emerald-400">
                        {c.displayCredits.toFixed(1)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num">
                        {c.displayCo2.toLocaleString()} kg
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
