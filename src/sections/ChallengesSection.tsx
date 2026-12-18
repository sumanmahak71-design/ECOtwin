import React, { useState } from 'react';
import { CheckCircle2, Target, Users } from 'lucide-react';
import { useEco } from '../context/EcoContext';

export function ChallengesSection() {
  const {
    t,
    language,
    currentUser,
    challenges,
    participations,
    joinChallenge,
    incrementChallengeProgress,
  } = useEco();

  const [modeFilter, setModeFilter] = useState<'all' | 'individual' | 'team'>('all');

  const filtered =
    modeFilter === 'all' ? challenges : challenges.filter((c) => c.mode === modeFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.challenges.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.challenges.subtitle}</p>
        </div>

        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
          {(
            [
              ['all', t.common.filterAll],
              ['individual', t.challenges.individual],
              ['team', t.challenges.team],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setModeFilter(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap eco-transition ${
                modeFilter === id
                  ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((chal) => {
          const part = participations.find(
            (p) => p.userId === currentUser.uid && p.challengeId === chal.id,
          );
          const pct = part ? Math.min(100, Math.round((part.progress / part.target) * 100)) : 0;
          const title = language === 'hi' ? chal.titleHi : chal.title;
          const desc = language === 'hi' ? chal.descriptionHi : chal.description;
          const duration = language === 'hi' ? chal.durationLabelHi : chal.durationLabel;
          const unit = language === 'hi' ? chal.unitHi : chal.unit;

          return (
            <div
              key={chal.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 capitalize">
                    {chal.mode === 'team' ? t.challenges.team : t.challenges.individual} · {duration}
                  </span>
                  <span className="flex items-center gap-1 font-mono-num">
                    <Users className="w-3.5 h-3.5" /> {chal.participantsCount}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
                <div className="text-xs font-mono-num font-semibold text-emerald-700 dark:text-emerald-400 pt-1">
                  Reward: +{chal.rewardPoints} pts · +{chal.rewardCredits} credits
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                {part ? (
                  <>
                    <div className="flex items-center justify-between text-xs font-mono-num">
                      <span className="text-slate-600 dark:text-slate-400">
                        {part.progress} / {part.target} {unit}
                      </span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {part.completed ? (
                      <div className="py-2 text-center text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> {t.common.completed}
                      </div>
                    ) : (
                      <button
                        onClick={() => incrementChallengeProgress(chal.id)}
                        className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold eco-transition"
                      >
                        {t.challenges.logProgress}
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    onClick={() => joinChallenge(chal.id)}
                    className="w-full py-2.5 rounded-xl border border-emerald-700 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs font-semibold flex items-center justify-center gap-2 eco-transition"
                  >
                    <Target className="w-4 h-4" />
                    <span>{t.common.join}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
