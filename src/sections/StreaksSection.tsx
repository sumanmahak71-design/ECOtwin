import React from 'react';
import { Award, Calendar, CheckCircle2, Flame, Lock } from 'lucide-react';
import { useEco } from '../context/EcoContext';

const MILESTONES = [
  { id: '3-Day Spark', days: 3, reward: '+50 pts' },
  { id: '7-Day Eco Habit', days: 7, reward: '+120 pts' },
  { id: '14-Day Canopy Guardian', days: 14, reward: '+260 pts' },
  { id: '30-Day Net-Zero Hero', days: 30, reward: '+600 pts' },
];

export function StreaksSection() {
  const { t, currentStreak, logDailyStreakCheckin } = useEco();

  const today = new Date().toISOString().slice(0, 10);
  const checkedToday = currentStreak.activeDates.includes(today);

  // Build last 30 days array ending today
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const iso = d.toISOString().slice(0, 10);
    return {
      iso,
      dayNum: d.getDate(),
      active: currentStreak.activeDates.includes(iso),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.streaks.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.streaks.subtitle}</p>
        </div>
        <button
          disabled={checkedToday}
          onClick={logDailyStreakCheckin}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 whitespace-nowrap eco-transition ${
            checkedToday
              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 cursor-default'
              : 'bg-emerald-700 hover:bg-emerald-800 text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{checkedToday ? t.streaks.loggedToday : t.streaks.logTodayBtn}</span>
        </button>
      </div>

      {/* Streak Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{t.streaks.currentStreak}</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 font-mono-num text-3xl font-bold text-slate-900 dark:text-white">
            {currentStreak.currentStreak} <span className="text-sm font-normal text-slate-400">{t.common.days}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{t.streaks.longestStreak}</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-mono-num text-3xl font-bold text-slate-900 dark:text-white">
            {currentStreak.longestStreak} <span className="text-sm font-normal text-slate-400">{t.common.days}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Active Days</span>
            <Calendar className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-mono-num text-3xl font-bold text-slate-900 dark:text-white">
            {currentStreak.activeDates.length}
          </div>
        </div>
      </div>

      {/* 30-Day Calendar Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
          {t.streaks.calendarTitle}
        </h3>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5">
          {last30Days.map((day) => (
            <div
              key={day.iso}
              title={day.iso}
              className={`h-14 rounded-xl border flex flex-col items-center justify-center font-mono-num text-xs ${
                day.active
                  ? 'bg-emerald-700 border-emerald-700 text-white font-semibold'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              <span>{day.dayNum}</span>
              <span className="text-[10px] opacity-80">{day.iso.slice(5, 7)}/{day.iso.slice(8, 10)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Milestone Badges */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
          {t.streaks.badgesTitle}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MILESTONES.map((m) => {
            const unlocked =
              currentStreak.unlockedMilestones.includes(m.id) || currentStreak.longestStreak >= m.days;
            return (
              <div
                key={m.id}
                className={`p-4 rounded-xl border space-y-2 ${
                  unlocked
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  {unlocked ? (
                    <Award className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                  ) : (
                    <Lock className="w-5 h-5 text-slate-400" />
                  )}
                  <span className="font-mono-num text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {m.reward}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{m.id}</div>
                <div className="text-xs text-slate-500">
                  {unlocked ? 'Unlocked' : `Reach ${m.days} active days`}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
