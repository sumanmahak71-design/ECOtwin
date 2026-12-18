import React, { useState } from 'react';
import { Check, Crown } from 'lucide-react';
import { useEco } from '../context/EcoContext';
import { BillingCycle, MembershipPlan } from '../types/ecotwin';

const PLANS: {
  id: MembershipPlan;
  name: string;
  audience: string;
  monthlyPrice: number;
  yearlyPrice: number;
  multiplier: string;
  limits: string[];
}[] = [
  {
    id: 'free',
    name: 'Free Citizen',
    audience: 'For individual residents starting out',
    monthlyPrice: 0,
    yearlyPrice: 0,
    multiplier: '1.0x Credit Multiplier',
    limits: [
      'Up to 10 verified activity submissions / month',
      'Standard peer verification queue',
      'Full Green Reward Hub & EcoQuiz access',
      '1 community membership & team slot',
    ],
  },
  {
    id: 'green_plus',
    name: 'Green Plus',
    audience: 'For active climate contributors',
    monthlyPrice: 149,
    yearlyPrice: 1430,
    multiplier: '1.25x Credit Multiplier',
    limits: [
      'Unlimited activity submissions & bill scans',
      '1.25x bonus Green Points on verified actions',
      'Priority ward peer-verification routing',
      'Up to 5 community teams & custom tasks',
    ],
  },
  {
    id: 'green_premium',
    name: 'Green Premium',
    audience: 'For ward champions & eco-captains',
    monthlyPrice: 349,
    yearlyPrice: 3350,
    multiplier: '1.5x Credit Multiplier',
    limits: [
      '1.5x bonus Green Points on all verified credits',
      'Early access to limited reward drops & vouchers',
      'Unlimited community creation & analytics export',
      'Dedicated EcoTwin AI monthly audit summary',
    ],
  },
];

export function MembershipSection() {
  const { t, currentUser, upgradeMembership } = useEco();
  const [billing, setBilling] = useState<BillingCycle>(currentUser.billingCycle || 'monthly');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.membership.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.membership.subtitle}</p>
        </div>

        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
          <button
            onClick={() => setBilling('monthly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold eco-transition ${
              billing === 'monthly'
                ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.membership.monthly}
          </button>
          <button
            onClick={() => setBilling('yearly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold eco-transition ${
              billing === 'yearly'
                ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.membership.yearly}
          </button>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200">
        {t.membership.demoNote}
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const isActive = currentUser.membershipPlan === plan.id;
          const price = billing === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 border flex flex-col justify-between space-y-6 ${
                isActive
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {plan.multiplier}
                  </span>
                  {isActive && (
                    <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                      <Crown className="w-3.5 h-3.5" /> {t.membership.currentPlan}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {plan.name}
                </h3>
                <p className="text-xs text-slate-500">{plan.audience}</p>
                <div className="pt-2 font-mono-num">
                  <span className="text-3xl font-bold text-slate-900 dark:text-white">
                    ₹{price.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-500">
                    /{billing === 'monthly' ? 'mo' : 'yr'}
                  </span>
                </div>

                <ul className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                  {plan.limits.map((lim) => (
                    <li
                      key={lim}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{lim}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                disabled={isActive}
                onClick={() => upgradeMembership(plan.id, billing)}
                className={`w-full py-2.5 rounded-xl text-xs font-semibold eco-transition ${
                  isActive
                    ? 'bg-emerald-700/15 text-emerald-800 dark:text-emerald-300 cursor-default'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                }`}
              >
                {isActive ? t.membership.currentPlan : t.membership.selectPlan}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
