import React, { useState } from 'react';
import { ArrowRight, Bot, MessageSquare, Send, X } from 'lucide-react';
import { useEco } from '../context/EcoContext';
import { NavSection } from '../types/ecotwin';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  navigateTo?: NavSection | null;
  source?: 'gemini' | 'local';
}

export function EcoAssistant() {
  const {
    t,
    language,
    currentUser,
    currentStreak,
    verificationRequests,
    redemptions,
    geminiAvailable,
    setActiveSection,
  } = useEco();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: t.ai.welcome,
      source: geminiAvailable ? 'gemini' : 'local',
    },
  ]);

  const pendingIncoming = verificationRequests.filter(
    (r) => r.verifierId === currentUser.uid && (r.status === 'pending' || r.status === 'info_requested'),
  ).length;

  const resolveLocalCommand = (queryText: string): { reply: string; navigateTo: NavSection | null } => {
    const q = queryText.toLowerCase();

    // Navigation commands (English & Hindi)
    if (q.includes('profile') || q.includes('setting') || q.includes('प्रोफ़ाइल') || q.includes('सेटिंग')) {
      return {
        reply:
          language === 'hi'
            ? `प्रोफ़ाइल और सेटिंग्स खोल रहा हूँ। वर्तमान खाता: ${currentUser.name} (${currentUser.wardNumber})।`
            : `Opening your Profile & Settings. Active account: ${currentUser.name} (${currentUser.wardNumber}).`,
        navigateTo: 'profile',
      };
    }
    if (q.includes('reward') || q.includes('redeem') || q.includes('voucher') || q.includes('रिवॉर्ड') || q.includes('पुरस्कार')) {
      return {
        reply:
          language === 'hi'
            ? `ग्रीन रिवॉर्ड हब खोल रहा हूँ। आपके पास ${currentUser.points.toLocaleString()} ग्रीन पॉइंट्स उपलब्ध हैं।`
            : `Opening Green Reward Hub. You currently have ${currentUser.points.toLocaleString()} Green Points ready to redeem.`,
        navigateTo: 'rewards',
      };
    }
    if (
      q.includes('calculator') ||
      q.includes('footprint') ||
      q.includes('bill') ||
      q.includes('verify') ||
      q.includes('activity') ||
      q.includes('कैलकुलेटर') ||
      q.includes('फुटप्रिंट')
    ) {
      return {
        reply:
          language === 'hi'
            ? `कार्बन फुटप्रिंट और सत्यापन अनुभाग खोल रहा हूँ। वर्तमान मासिक उत्सर्जन: ${currentUser.monthlyEmissionsKg} kg CO₂e।`
            : `Opening My Carbon Footprint & Verification. Your current monthly footprint is ${currentUser.monthlyEmissionsKg} kg CO₂e.`,
        navigateTo: 'footprint',
      };
    }
    if (q.includes('quiz') || q.includes('क्विज़')) {
      return {
        reply: language === 'hi' ? 'इको-क्विज़ एरिना खोल रहा हूँ।' : 'Opening EcoQuiz Arena.',
        navigateTo: 'quiz',
      };
    }
    if (q.includes('streak') || q.includes('स्ट्रीक')) {
      return {
        reply:
          language === 'hi'
            ? `इको स्ट्रीक्स खोल रहा हूँ। आपकी वर्तमान स्ट्रीक ${currentStreak.currentStreak} दिन है।`
            : `Opening Eco Streaks. Your active streak is ${currentStreak.currentStreak} days (best: ${currentStreak.longestStreak} days).`,
        navigateTo: 'streaks',
      };
    }
    if (q.includes('community') || q.includes('team') || q.includes('समुदाय') || q.includes('टीम')) {
      return {
        reply: language === 'hi' ? 'समुदाय और टीम अनुभाग खोल रहा हूँ।' : 'Opening Community & Teams.',
        navigateTo: 'community',
      };
    }
    if (q.includes('challenge') || q.includes('चुनौती')) {
      return {
        reply: language === 'hi' ? 'चुनौतियाँ अनुभाग खोल रहा हूँ।' : 'Opening Challenges.',
        navigateTo: 'challenges',
      };
    }
    if (q.includes('leaderboard') || q.includes('rank') || q.includes('लीडरबोर्ड') || q.includes('रैंक')) {
      return {
        reply: language === 'hi' ? 'लीडरबोर्ड खोल रहा हूँ।' : 'Opening the Dividend Leaderboard.',
        navigateTo: 'leaderboard',
      };
    }
    if (q.includes('membership') || q.includes('plan') || q.includes('मेंबरशिप')) {
      return {
        reply:
          language === 'hi'
            ? `ग्रीन मेंबरशिप खोल रहा हूँ। आपका वर्तमान प्लान: ${currentUser.membershipPlan}।`
            : `Opening Green Membership. Your current tier is ${currentUser.membershipPlan.replace('_', ' ')}.`,
        navigateTo: 'membership',
      };
    }
    if (q.includes('overview') || q.includes('dashboard') || q.includes('home') || q.includes('डैशबोर्ड')) {
      return {
        reply: language === 'hi' ? 'सारांश डैशबोर्ड पर जा रहा हूँ।' : 'Taking you back to Overview.',
        navigateTo: 'overview',
      };
    }

    // Account-specific informational queries
    if (q.includes('point') || q.includes('credit') || q.includes('score') || q.includes('पॉइंट') || q.includes('क्रेडिट')) {
      return {
        reply:
          language === 'hi'
            ? `${currentUser.name}, आपके पास ${currentUser.points.toLocaleString()} ग्रीन पॉइंट्स, ${currentUser.carbonCredits.toFixed(1)} सत्यापित कार्बन क्रेडिट और ${currentUser.carbonScore} कार्बन स्कोर है।`
            : `${currentUser.name}, you have ${currentUser.points.toLocaleString()} Green Points, ${currentUser.carbonCredits.toFixed(1)} verified Carbon Credits, and a Carbon Score of ${currentUser.carbonScore}/100.`,
        navigateTo: null,
      };
    }

    if (q.includes('how') || q.includes('earn') || q.includes('कैसे')) {
      return {
        reply:
          language === 'hi'
            ? 'क्रेडिट कमाने के लिए: 1) "मेरा कार्बन फुटप्रिंट" में वृक्षारोपण, साइकिलिंग या बिजली बचत गतिविधि प्रमाण सहित जमा करें। 2) दूसरा उपयोगकर्ता उसे सत्यापित करेगा। 3) सत्यापन के बाद क्रेडिट स्वचालित रूप से जुड़ जाते हैं!'
            : `To earn verified Carbon Credits: 1) Submit an eco-activity with proof in "My Carbon Footprint". 2) A second peer user verifies it (${pendingIncoming} pending in your queue right now). 3) Credits and Green Points unlock immediately after approval.`,
        navigateTo: null,
      };
    }

    return {
      reply:
        language === 'hi'
          ? `आपके पास ${currentUser.points} पॉइंट्स, ${currentStreak.currentStreak} दिन की स्ट्रीक और ${redemptions.filter((r) => r.userId === currentUser.uid).length} रिडेम्पशन हैं। आप "प्रोफ़ाइल खोलें", "रिवॉर्ड दिखाएँ" या "कैलकुलेटर खोलें" आज़मा सकते हैं।`
          : `You have ${currentUser.points.toLocaleString()} Green Points, ${pendingIncoming} incoming verification request(s), and a ${currentStreak.currentStreak}-day streak. Try commands like "Open my profile", "Show my rewards", or "Open carbon calculator".`,
      navigateTo: null,
    };
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          userContext: {
            name: currentUser.name,
            city: currentUser.city,
            wardNumber: currentUser.wardNumber,
            points: currentUser.points,
            carbonCredits: currentUser.carbonCredits,
            carbonScore: currentUser.carbonScore,
            monthlyEmissionsKg: currentUser.monthlyEmissionsKg,
            membershipPlan: currentUser.membershipPlan,
            streak: currentStreak.currentStreak,
            pendingIncomingVerifications: pendingIncoming,
          },
        }),
      });

      const data = await resp.json();
      if (resp.ok && data.mode === 'gemini' && data.reply) {
        const navTarget = data.navigateTo as NavSection | null;
        if (navTarget) setActiveSection(navTarget);
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            text: data.reply,
            navigateTo: navTarget,
            source: 'gemini',
          },
        ]);
        setLoading(false);
        return;
      }
    } catch {
      // Use deterministic local assistant fallback cleanly
    }

    const localRes = resolveLocalCommand(trimmed);
    if (localRes.navigateTo) {
      setActiveSection(localRes.navigateTo);
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: localRes.reply,
        navigateTo: localRes.navigateTo,
        source: 'local',
      },
    ]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-[calc(100vw-2.5rem)] sm:w-96 h-[480px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-[#0B2E22] text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/25 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-emerald-200" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{t.ai.title}</div>
                <div className="text-[11px] text-emerald-200/80">
                  {geminiAvailable ? t.ai.geminiLive : t.ai.localAssistant}
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-emerald-900/60 text-emerald-100"
              aria-label="Close AI assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50 dark:bg-slate-950/60">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.navigateTo && (
                    <button
                      onClick={() => setActiveSection(m.navigateTo!)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <span>{t.nav[m.navigateTo]}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-500 px-2">Thinking...</div>
            )}
          </div>

          {/* Quick Command Chips */}
          <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-1.5 overflow-x-auto">
            {t.ai.quickPrompts.map((p) => (
              <button
                key={p}
                onClick={() => sendMessage(p)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-[11px] font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 border border-slate-200 dark:border-slate-700"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.ai.placeholder}
              className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white flex items-center justify-center"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="ml-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#0B2E22] hover:bg-[#114231] text-white shadow-lg border border-emerald-400/25 eco-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        aria-label={t.ai.title}
      >
        <MessageSquare className="w-4 h-4 text-emerald-300" />
        <span className="text-xs font-semibold whitespace-nowrap">ECOTWIN AI</span>
      </button>
    </div>
  );
}
