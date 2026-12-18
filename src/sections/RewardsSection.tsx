import React, { useState } from 'react';
import { Check, Gift, Handshake, Ticket, Wallet } from 'lucide-react';
import { useEco } from '../context/EcoContext';
import { RewardCategory } from '../types/ecotwin';

export function RewardsSection() {
  const { t, language, currentUser, rewards, redemptions, redeemReward } = useEco();
  const [filter, setFilter] = useState<'all' | RewardCategory>('all');
  const [lastVoucher, setLastVoucher] = useState<{ title: string; code: string } | null>(null);

  const userRedemptions = redemptions.filter((r) => r.userId === currentUser.uid);
  const filteredRewards =
    filter === 'all' ? rewards : rewards.filter((r) => r.category === filter);

  const categories: { id: 'all' | RewardCategory; label: string }[] = [
    { id: 'all', label: t.common.filterAll },
    { id: 'stationery', label: language === 'hi' ? 'स्टेशनरी' : 'Stationery' },
    { id: 'headphones', label: language === 'hi' ? 'हेडफ़ोन' : 'Headphones' },
    { id: 'earbuds', label: language === 'hi' ? 'ईयरबड्स' : 'Earbuds' },
    { id: 'voucher', label: language === 'hi' ? 'गिफ्ट वाउचर' : 'Gift Vouchers' },
    { id: 'cashback', label: language === 'hi' ? 'कैशबैक' : 'Cashback' },
    { id: 'cinema', label: language === 'hi' ? 'मूवी टिकट' : 'Movie Tickets' },
  ];

  return (
    <div className="space-y-6">
      {/* Balance Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.rewards.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.rewards.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-4 shrink-0">
          <div className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
            <div className="text-xs text-emerald-800 dark:text-emerald-300">
              {t.rewards.availablePoints}
            </div>
            <div className="font-mono-num text-2xl font-bold text-emerald-900 dark:text-white">
              {currentUser.points.toLocaleString()}
            </div>
          </div>
          <div className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.rewards.availableCredits}
            </div>
            <div className="font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
              {currentUser.carbonCredits.toFixed(1)}
            </div>
          </div>
        </div>
      </div>

      {/* Voucher Confirmation Banner */}
      {lastVoucher && (
        <div className="bg-emerald-900 text-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Check className="w-5 h-5 text-emerald-300 shrink-0" />
            <div>
              <div className="text-sm font-semibold">{t.rewards.redeemSuccess}</div>
              <div className="text-xs text-emerald-200">{lastVoucher.title}</div>
            </div>
          </div>
          <div className="font-mono-num text-sm font-bold px-3 py-1.5 rounded-lg bg-white/10 border border-white/20">
            {lastVoucher.code}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap eco-transition ${
              filter === cat.id
                ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Reward Marketplace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRewards.map((item) => {
          const canAfford = currentUser.points >= item.pointsCost;
          const inStock = item.available && item.stock > 0;
          const title = language === 'hi' ? item.titleHi : item.title;
          const desc = language === 'hi' ? item.descriptionHi : item.description;
          const partner = language === 'hi' ? item.partnerTypeHi : item.partnerType;

          return (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                {item.imagePath ? (
                  <img
                    src={item.imagePath}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0B2E22] to-emerald-700 p-6 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between">
                      <Wallet className="w-8 h-8 text-emerald-200" />
                      <span className="font-mono-num text-xs opacity-80">CASHBACK CREDIT</span>
                    </div>
                    <div>
                      <div className="font-display text-3xl font-bold">₹250</div>
                      <div className="text-xs text-emerald-100 mt-1">
                        Transit & Electricity Bill Dividend
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {partner} · {item.stock} left
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mt-1">
                    {title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono-num text-lg font-bold text-emerald-700 dark:text-emerald-400">
                      {item.pointsCost.toLocaleString()} pts
                    </div>
                  </div>
                  <button
                    disabled={!canAfford || !inStock}
                    onClick={async () => {
                      const res = await redeemReward(item.id);
                      if (res.ok && res.voucherCode) {
                        setLastVoucher({ title, code: res.voucherCode });
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap eco-transition ${
                      canAfford && inStock
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {!inStock
                      ? t.rewards.outOfStock
                      : !canAfford
                      ? t.rewards.insufficientPoints
                      : t.common.redeem}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Redemption History + Partner Program */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Ticket className="w-4 h-4 text-emerald-600" />
            <span>{t.rewards.historyTitle}</span>
          </h3>
          {userRedemptions.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No rewards redeemed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Reward</th>
                    <th className="py-2 pr-4 font-medium">Voucher Code</th>
                    <th className="py-2 pr-4 font-medium text-right">Points</th>
                    <th className="py-2 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {userRedemptions.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                        {r.rewardTitle}
                      </td>
                      <td className="py-2.5 pr-4 font-mono-num text-emerald-700 dark:text-emerald-400">
                        {r.voucherCode}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono-num">
                        -{r.pointsSpent.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right font-mono-num text-slate-500">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <Handshake className="w-5 h-5" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.rewards.partnersTitle}
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {t.rewards.partnersDesc}
          </p>
          <div className="space-y-2 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <div className="font-semibold">Municipal Carbon Pool (Demo Partner Tier)</div>
              <div className="text-slate-500 mt-0.5">Funds public transit & utility cashback</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <div className="font-semibold">Local Eco-Retail Cooperative (Demo Partner Tier)</div>
              <div className="text-slate-500 mt-0.5">Supplies stationery, audio gear & cinema passes</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
