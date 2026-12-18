import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ActivityCategory,
  ActivityRecord,
  BillAnalysisResult,
  BillingCycle,
  CarbonTransaction,
  Challenge,
  ChallengeParticipation,
  Community,
  EvidenceType,
  Language,
  MembershipPlan,
  MonthlyEmissionPoint,
  NavSection,
  NotificationItem,
  QuizAttempt,
  RedemptionRecord,
  RewardItem,
  StreakRecord,
  Team,
  ThemeMode,
  UserAccount,
  VerificationRequest,
} from '../types/ecotwin';
import {
  INITIAL_ACTIVITIES,
  INITIAL_CHALLENGE_PARTICIPATIONS,
  INITIAL_CHALLENGES,
  INITIAL_COMMUNITIES,
  INITIAL_MONTHLY_SERIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_REDEMPTIONS,
  INITIAL_REWARDS,
  INITIAL_STREAKS,
  INITIAL_TEAMS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
  INITIAL_VERIFICATION_REQUESTS,
} from '../data/seedData';
import { Translations, translations } from '../i18n/translations';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from '../lib/firebase';

const STORAGE_KEY = 'ecotwin_persisted_state_v1';

interface PersistedState {
  activeUserId: string;
  users: UserAccount[];
  activities: ActivityRecord[];
  verificationRequests: VerificationRequest[];
  transactions: CarbonTransaction[];
  rewards: RewardItem[];
  redemptions: RedemptionRecord[];
  quizAttempts: QuizAttempt[];
  streaks: Record<string, StreakRecord>;
  communities: Community[];
  teams: Team[];
  challenges: Challenge[];
  participations: ChallengeParticipation[];
  notifications: NotificationItem[];
  monthlySeries: MonthlyEmissionPoint[];
  language: Language;
  theme: ThemeMode;
  lastBillAnalysis: BillAnalysisResult | null;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt localStorage and re-seed cleanly
  }
  return {
    activeUserId: INITIAL_USERS[0].uid,
    users: INITIAL_USERS,
    activities: INITIAL_ACTIVITIES,
    verificationRequests: INITIAL_VERIFICATION_REQUESTS,
    transactions: INITIAL_TRANSACTIONS,
    rewards: INITIAL_REWARDS,
    redemptions: INITIAL_REDEMPTIONS,
    quizAttempts: INITIAL_QUIZ_ATTEMPTS,
    streaks: INITIAL_STREAKS,
    communities: INITIAL_COMMUNITIES,
    teams: INITIAL_TEAMS,
    challenges: INITIAL_CHALLENGES,
    participations: INITIAL_CHALLENGE_PARTICIPATIONS,
    notifications: INITIAL_NOTIFICATIONS,
    monthlySeries: INITIAL_MONTHLY_SERIES,
    language: 'en',
    theme: 'light',
    lastBillAnalysis: null,
  };
}

export function getPlanMultiplier(plan: MembershipPlan): number {
  if (plan === 'green_premium') return 1.5;
  if (plan === 'green_plus') return 1.25;
  return 1.0;
}

interface EcoContextValue {
  activeSection: NavSection;
  setActiveSection: (s: NavSection) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  theme: ThemeMode;
  toggleTheme: () => void;
  currentUser: UserAccount;
  users: UserAccount[];
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  isCloudMode: boolean;
  geminiAvailable: boolean;
  activities: ActivityRecord[];
  verificationRequests: VerificationRequest[];
  transactions: CarbonTransaction[];
  rewards: RewardItem[];
  redemptions: RedemptionRecord[];
  quizAttempts: QuizAttempt[];
  currentStreak: StreakRecord;
  communities: Community[];
  teams: Team[];
  challenges: Challenge[];
  participations: ChallengeParticipation[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  monthlySeries: MonthlyEmissionPoint[];
  lastBillAnalysis: BillAnalysisResult | null;
  toastMessage: { text: string; type: 'success' | 'error' | 'info' } | null;
  clearToast: () => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;

  // Auth & Account actions
  switchDemoUser: (uid: string) => void;
  signInDemo: (email: string, password: string) => { ok: boolean; message: string };
  signUpDemo: (payload: {
    name: string;
    email: string;
    password: string;
    city: string;
    state: string;
    wardNumber: string;
  }) => { ok: boolean; message: string };
  resetPasswordDemo: (email: string) => { ok: boolean; message: string };
  signInWithGoogle: () => Promise<void>;
  signOutAccount: () => Promise<void>;
  updateUserProfile: (patch: Partial<UserAccount>) => Promise<void>;
  resetDemoState: () => void;

  // Core sustainability flows
  calculateFootprint: (inputs: {
    electricityKwh: number;
    transportKm: number;
    lpgCylinders: number;
    wasteKg: number;
    dietType: 'plant_based' | 'balanced' | 'meat_heavy';
  }) => void;
  analyzeElectricityBill: (payload: {
    fileName: string;
    mimeType: string;
    base64Data?: string;
    monthlyUnitsHint: number;
  }) => Promise<BillAnalysisResult>;
  submitActivity: (payload: {
    category: ActivityCategory;
    title: string;
    description: string;
    quantity: number;
    unit: string;
    evidenceType: EvidenceType;
    evidenceName: string;
    evidencePreviewUrl?: string;
    location: string;
    city: string;
    wardNumber: string;
    verifierId: string;
  }) => Promise<void>;
  respondToVerification: (
    requestId: string,
    decision: 'approved' | 'rejected' | 'info_requested',
    comment: string,
  ) => Promise<void>;
  resubmitActivityInfo: (activityId: string, description: string, evidenceName: string) => void;
  redeemReward: (rewardId: string) => Promise<{ ok: boolean; message: string; voucherCode?: string }>;
  recordQuizAttempt: (payload: {
    quizId: string;
    quizTitle: string;
    cadence: 'weekly' | 'monthly' | 'yearly';
    score: number;
    totalQuestions: number;
    pointsEarned: number;
    timeTakenSeconds: number;
  }) => Promise<void>;
  logDailyStreakCheckin: () => void;
  createCommunity: (payload: { name: string; city: string; wardNumber: string; description: string }) => void;
  joinCommunity: (communityId: string) => void;
  createCommunityTask: (communityId: string, title: string, targetCount: number, rewardPoints: number) => void;
  contributeCommunityTask: (communityId: string, taskId: string, note: string) => void;
  sendCommunityMessage: (communityId: string, text: string, isAnnouncement: boolean) => void;
  createTeam: (communityId: string, name: string) => void;
  joinChallenge: (challengeId: string) => void;
  incrementChallengeProgress: (challengeId: string) => void;
  upgradeMembership: (plan: MembershipPlan, billingCycle: BillingCycle) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const EcoContext = createContext<EcoContextValue | null>(null);

export function EcoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [geminiAvailable, setGeminiAvailable] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
  };
  const clearToast = () => setToastMessage(null);

  // Auto-dismiss toast after 4.5s
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Persist local state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded on large attachments
    }
  }, [state]);

  // Sync HTML .dark class with theme
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Check backend health (/api/health) & Firestore connectivity on mount
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setGeminiAvailable(Boolean(data?.geminiConfigured)))
      .catch(() => setGeminiAvailable(false));

    testFirestoreConnection().catch(() => {});

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);

      if (fbUser) {
        try {
          const userRef = doc(db, 'users', fbUser.uid);
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const starter: UserAccount = {
              uid: fbUser.uid,
              name: fbUser.displayName || 'Eco Member',
              email: fbUser.email || 'member@ecotwin.app',
              city: 'Bengaluru',
              state: 'Karnataka',
              wardNumber: 'Ward 14',
              points: 500,
              carbonCredits: 5.0,
              carbonScore: 72,
              monthlyEmissionsKg: 240,
              emissionBreakdown: { electricity: 105, transport: 72, waste: 28, diet: 35 },
              communityId: 'comm_indiranagar',
              membershipPlan: 'free',
              billingCycle: 'monthly',
              achievements: ['Verified Google Member'],
              notifyVerifications: true,
              notifyChallenges: true,
              notifyCommunity: true,
              isDemoAccount: false,
              createdAt: new Date().toISOString(),
            };
            await setDoc(userRef, {
              uid: fbUser.uid,
              name: starter.name,
              email: starter.email,
              city: starter.city,
              state: starter.state,
              wardNumber: starter.wardNumber,
              points: starter.points,
              carbonCredits: starter.carbonCredits,
              carbonScore: starter.carbonScore,
              monthlyEmissionsKg: starter.monthlyEmissionsKg,
              language: state.language,
              theme: state.theme,
              membershipPlan: starter.membershipPlan,
              notifyVerifications: true,
              notifyChallenges: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            await setDoc(doc(db, 'publicProfiles', fbUser.uid), {
              uid: fbUser.uid,
              displayName: starter.name,
              city: starter.city,
              wardNumber: starter.wardNumber,
              points: starter.points,
              verifiedCredits: starter.carbonCredits,
              carbonScore: starter.carbonScore,
              streakCurrent: 1,
              communityId: starter.communityId,
              membershipPlan: starter.membershipPlan,
              updatedAt: serverTimestamp(),
            });
            setState((prev) => ({
              ...prev,
              activeUserId: fbUser.uid,
              users: [starter, ...prev.users.filter((u) => u.uid !== fbUser.uid)],
              streaks: {
                ...prev.streaks,
                [fbUser.uid]: {
                  userId: fbUser.uid,
                  currentStreak: 1,
                  longestStreak: 1,
                  lastActiveDate: new Date().toISOString().slice(0, 10),
                  activeDates: [new Date().toISOString().slice(0, 10)],
                  unlockedMilestones: [],
                },
              },
            }));
          } else {
            const data = snap.data();
            const synced: UserAccount = {
              uid: fbUser.uid,
              name: String(data.name || fbUser.displayName || 'Eco Member'),
              email: String(data.email || fbUser.email || ''),
              city: String(data.city || 'Bengaluru'),
              state: String(data.state || 'Karnataka'),
              wardNumber: String(data.wardNumber || 'Ward 14'),
              points: Number(data.points ?? 0),
              carbonCredits: Number(data.carbonCredits ?? 0),
              carbonScore: Number(data.carbonScore ?? 70),
              monthlyEmissionsKg: Number(data.monthlyEmissionsKg ?? 240),
              emissionBreakdown: { electricity: 105, transport: 72, waste: 28, diet: 35 },
              communityId: 'comm_indiranagar',
              membershipPlan: (data.membershipPlan as MembershipPlan) || 'free',
              billingCycle: 'monthly',
              achievements: ['Verified Google Member'],
              notifyVerifications: data.notifyVerifications !== false,
              notifyChallenges: data.notifyChallenges !== false,
              notifyCommunity: true,
              isDemoAccount: false,
              createdAt: new Date().toISOString(),
            };
            // Load user's Firestore activities & redemptions bounded by limit(50)
            const actSnap = await getDocs(
              query(collection(db, 'activities'), where('userId', '==', fbUser.uid), limit(50)),
            );
            const cloudActs: ActivityRecord[] = actSnap.docs.map((d) => {
              const v = d.data();
              return {
                id: d.id,
                userId: String(v.userId),
                userName: String(v.userName),
                category: v.category as ActivityCategory,
                title: String(v.title),
                description: String(v.description || ''),
                quantity: Number(v.quantity || 1),
                unit: String(v.unit || 'units'),
                estimatedCo2SavedKg: Number(v.estimatedCo2SavedKg || 0),
                pointsPending: Number(v.pointsPending || 0),
                creditsPending: Number(v.creditsPending || 0),
                evidenceType: (v.evidenceType as EvidenceType) || 'photo',
                evidenceName: String(v.evidenceName || 'evidence'),
                location: String(v.location || ''),
                city: String(v.city || ''),
                wardNumber: String(v.wardNumber || ''),
                verifierId: String(v.verifierId || ''),
                verifierName: String(v.verifierName || ''),
                status: v.status,
                verificationNote: String(v.verificationNote || ''),
                creditClaimed: Boolean(v.creditClaimed),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              };
            });

            setState((prev) => ({
              ...prev,
              activeUserId: fbUser.uid,
              users: [synced, ...prev.users.filter((u) => u.uid !== fbUser.uid)],
              activities:
                cloudActs.length > 0
                  ? [...cloudActs, ...prev.activities.filter((a) => a.userId !== fbUser.uid)]
                  : prev.activities,
            }));
          }
        } catch (err) {
          console.warn('Firestore profile load notice:', err);
        }
      }
    });

    return () => unsub();
  }, []);

  const currentUser = useMemo(() => {
    return state.users.find((u) => u.uid === state.activeUserId) || state.users[0];
  }, [state.users, state.activeUserId]);

  const isCloudMode = Boolean(firebaseUser && currentUser.uid === firebaseUser.uid);

  const currentStreak: StreakRecord = useMemo(() => {
    return (
      state.streaks[currentUser.uid] || {
        userId: currentUser.uid,
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: new Date().toISOString().slice(0, 10),
        activeDates: [new Date().toISOString().slice(0, 10)],
        unlockedMilestones: [],
      }
    );
  }, [state.streaks, currentUser.uid]);

  const unreadNotificationCount = useMemo(
    () => state.notifications.filter((n) => n.userId === currentUser.uid && !n.read).length,
    [state.notifications, currentUser.uid],
  );

  const t = translations[state.language];

  const setLanguage = (lang: Language) => {
    setState((prev) => ({ ...prev, language: lang }));
  };

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  };

  const switchDemoUser = (uid: string) => {
    const target = state.users.find((u) => u.uid === uid);
    if (!target) return;
    setState((prev) => ({ ...prev, activeUserId: uid }));
    showToast(`Switched active account to ${target.name} (${target.wardNumber})`, 'info');
  };

  const signInDemo = (email: string, password: string) => {
    const found = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && (u.password || 'eco123') === password,
    );
    if (!found) {
      return { ok: false, message: 'Invalid demo credentials. Try aarav.sharma@ecotwin.demo / eco123.' };
    }
    setState((prev) => ({ ...prev, activeUserId: found.uid }));
    showToast(`Signed in as ${found.name}`);
    return { ok: true, message: `Signed in as ${found.name}` };
  };

  const signUpDemo = (payload: {
    name: string;
    email: string;
    password: string;
    city: string;
    state: string;
    wardNumber: string;
  }) => {
    const exists = state.users.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
    if (exists) {
      return { ok: false, message: 'An account with this email already exists.' };
    }
    const uid = `demo_${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);
    const newUser: UserAccount = {
      uid,
      name: payload.name.trim(),
      email: payload.email.trim(),
      password: payload.password,
      city: payload.city.trim() || 'Bengaluru',
      state: payload.state.trim() || 'Karnataka',
      wardNumber: payload.wardNumber.trim() || 'Ward 14',
      points: 200,
      carbonCredits: 2.0,
      carbonScore: 68,
      monthlyEmissionsKg: 250,
      emissionBreakdown: { electricity: 110, transport: 75, waste: 30, diet: 35 },
      communityId: state.communities[0]?.id || 'comm_indiranagar',
      membershipPlan: 'free',
      billingCycle: 'monthly',
      achievements: ['New EcoTwin Member'],
      notifyVerifications: true,
      notifyChallenges: true,
      notifyCommunity: true,
      isDemoAccount: true,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      activeUserId: uid,
      users: [newUser, ...prev.users],
      streaks: {
        ...prev.streaks,
        [uid]: {
          userId: uid,
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: today,
          activeDates: [today],
          unlockedMilestones: [],
        },
      },
      notifications: [
        {
          id: `notif_${Date.now()}`,
          userId: uid,
          title: 'Welcome to ECOTWIN',
          message: 'You received 200 starter Green Points. Calculate your footprint to begin.',
          type: 'system',
          read: false,
          linkSection: 'footprint',
          createdAt: new Date().toISOString(),
        },
        ...prev.notifications,
      ],
    }));
    showToast(`Account created for ${newUser.name}`);
    return { ok: true, message: 'Account created successfully.' };
  };

  const resetPasswordDemo = (email: string) => {
    const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { ok: false, message: 'No demo account matches that email address.' };
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.uid === found.uid ? { ...u, password: 'eco123' } : u)),
    }));
    return {
      ok: true,
      message: `Demo password for ${found.email} has been reset to "eco123".`,
    };
  };

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google (Firebase Sync Active)');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google sign-in cancelled or failed.';
      showToast(msg, 'error');
    }
  };

  const signOutAccount = async () => {
    if (firebaseUser) {
      await firebaseSignOut(auth);
    }
    setState((prev) => ({ ...prev, activeUserId: INITIAL_USERS[0].uid }));
    showToast('Signed out to Demo Sandbox', 'info');
  };

  const updateUserProfile = async (patch: Partial<UserAccount>) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.uid === currentUser.uid ? { ...u, ...patch } : u)),
    }));
    if (isCloudMode && firebaseUser) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          name: patch.name ?? currentUser.name,
          city: patch.city ?? currentUser.city,
          state: patch.state ?? currentUser.state,
          wardNumber: patch.wardNumber ?? currentUser.wardNumber,
          notifyVerifications: patch.notifyVerifications ?? currentUser.notifyVerifications,
          notifyChallenges: patch.notifyChallenges ?? currentUser.notifyChallenges,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    }
    showToast('Profile settings saved');
  };

  const resetDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      activeUserId: INITIAL_USERS[0].uid,
      users: INITIAL_USERS,
      activities: INITIAL_ACTIVITIES,
      verificationRequests: INITIAL_VERIFICATION_REQUESTS,
      transactions: INITIAL_TRANSACTIONS,
      rewards: INITIAL_REWARDS,
      redemptions: INITIAL_REDEMPTIONS,
      quizAttempts: INITIAL_QUIZ_ATTEMPTS,
      streaks: INITIAL_STREAKS,
      communities: INITIAL_COMMUNITIES,
      teams: INITIAL_TEAMS,
      challenges: INITIAL_CHALLENGES,
      participations: INITIAL_CHALLENGE_PARTICIPATIONS,
      notifications: INITIAL_NOTIFICATIONS,
      monthlySeries: INITIAL_MONTHLY_SERIES,
      language: state.language,
      theme: state.theme,
      lastBillAnalysis: null,
    });
    showToast('Demo state restored to initial hackathon dataset', 'info');
  };

  const calculateFootprint = (inputs: {
    electricityKwh: number;
    transportKm: number;
    lpgCylinders: number;
    wasteKg: number;
    dietType: 'plant_based' | 'balanced' | 'meat_heavy';
  }) => {
    const elecKg = Math.round(inputs.electricityKwh * 0.82);
    const transKg = Math.round(inputs.transportKm * 0.19);
    const lpgKg = Math.round(inputs.lpgCylinders * 42.5);
    const wasteKg = Math.round(inputs.wasteKg * 0.58);
    const dietKg = inputs.dietType === 'plant_based' ? 28 : inputs.dietType === 'balanced' ? 45 : 74;

    const totalKg = elecKg + transKg + lpgKg + wasteKg + dietKg;
    // Lower emissions -> higher score (max 100)
    const computedScore = Math.max(25, Math.min(98, Math.round(115 - totalKg / 5.2)));

    const tx: CarbonTransaction = {
      id: `tx_fp_${Date.now()}`,
      userId: currentUser.uid,
      type: 'footprint_log',
      amountPoints: 0,
      amountCredits: 0,
      co2DeltaKg: totalKg,
      referenceId: `fp_${new Date().toISOString().slice(0, 7)}`,
      description: `Monthly footprint calculated: ${totalKg} kg CO₂e (Score ${computedScore})`,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid
          ? {
              ...u,
              monthlyEmissionsKg: totalKg,
              carbonScore: computedScore,
              emissionBreakdown: {
                electricity: elecKg + lpgKg,
                transport: transKg,
                waste: wasteKg,
                diet: dietKg,
              },
            }
          : u,
      ),
      monthlySeries: prev.monthlySeries.map((m, idx) =>
        idx === prev.monthlySeries.length - 1 ? { ...m, emissionsKg: totalKg } : m,
      ),
      transactions: [tx, ...prev.transactions],
    }));

    showToast(`Footprint updated: ${totalKg} kg CO₂e/month · Carbon Score ${computedScore}`);
  };

  const analyzeElectricityBill = async (payload: {
    fileName: string;
    mimeType: string;
    base64Data?: string;
    monthlyUnitsHint: number;
  }): Promise<BillAnalysisResult> => {
    try {
      const resp = await fetch('/api/ai/analyze-bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.mode === 'gemini' && data.analysis) {
          const resObj: BillAnalysisResult = {
            fileName: payload.fileName,
            mode: 'gemini',
            kwh: Number(data.analysis.kwh) || payload.monthlyUnitsHint,
            co2Kg: Number(data.analysis.co2Kg) || Math.round(payload.monthlyUnitsHint * 0.82),
            billingMonth: String(data.analysis.billingMonth || 'December 2026'),
            providerName: String(data.analysis.providerName || 'Municipal Utility Grid'),
            summary: String(data.analysis.summary || 'Electricity bill analyzed via Gemini.'),
            recommendations: Array.isArray(data.analysis.recommendations)
              ? data.analysis.recommendations
              : ['Shift heavy appliance loads off peak hours.'],
            analyzedAt: new Date().toISOString(),
          };
          setState((prev) => ({ ...prev, lastBillAnalysis: resObj }));
          return resObj;
        }
      }
    } catch {
      // Fall back cleanly to simulated analyzer
    }

    const kwh = payload.monthlyUnitsHint > 0 ? payload.monthlyUnitsHint : 235;
    const co2Kg = Math.round(kwh * 0.82);
    const simulated: BillAnalysisResult = {
      fileName: payload.fileName,
      mode: 'simulated',
      kwh,
      co2Kg,
      billingMonth: 'December 2026',
      providerName: `${currentUser.city} Power Utility (Simulated)`,
      summary: `Simulated bill extraction for "${payload.fileName}": estimated ${kwh} kWh usage producing ${co2Kg} kg CO₂e at 0.82 kg/kWh grid factor.`,
      recommendations: [
        'Set AC thermostats to 25–26°C to trim cooling demand by up to 24%.',
        'Use smart power strips to cut phantom standby consumption by 8–12 kWh/month.',
        'Submit next month’s lower bill in "Submit Eco Activity" to earn conservation credits.',
      ],
      analyzedAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, lastBillAnalysis: simulated }));
    return simulated;
  };

  const submitActivity = async (payload: {
    category: ActivityCategory;
    title: string;
    description: string;
    quantity: number;
    unit: string;
    evidenceType: EvidenceType;
    evidenceName: string;
    evidencePreviewUrl?: string;
    location: string;
    city: string;
    wardNumber: string;
    verifierId: string;
  }) => {
    const verifier = state.users.find((u) => u.uid === payload.verifierId) || state.users.find((u) => u.uid !== currentUser.uid)!;

    // Duplicate check guard: prevent identical title+category within pending state
    const duplicate = state.activities.some(
      (a) =>
        a.userId === currentUser.uid &&
        a.title.trim().toLowerCase() === payload.title.trim().toLowerCase() &&
        a.status === 'pending_verification',
    );
    if (duplicate) {
      showToast('An identical pending submission already exists.', 'error');
      return;
    }

    const factorMap: Record<ActivityCategory, { co2PerUnit: number; ptsPerUnit: number }> = {
      tree_plantation: { co2PerUnit: 22, ptsPerUnit: 85 },
      cycling: { co2PerUnit: 0.25, ptsPerUnit: 5 },
      recycling: { co2PerUnit: 1.8, ptsPerUnit: 18 },
      electricity_conservation: { co2PerUnit: 0.82, ptsPerUnit: 6 },
      solar: { co2PerUnit: 0.82, ptsPerUnit: 7 },
      public_transit: { co2PerUnit: 0.16, ptsPerUnit: 4 },
    };

    const factor = factorMap[payload.category];
    const estimatedCo2SavedKg = Number((Math.max(1, payload.quantity) * factor.co2PerUnit).toFixed(1));
    const multiplier = getPlanMultiplier(currentUser.membershipPlan);
    const pointsPending = Math.max(40, Math.round(payload.quantity * factor.ptsPerUnit * multiplier));
    const creditsPending = Number((pointsPending / 100).toFixed(2));
    const now = new Date().toISOString();
    const actId = `act_${Date.now()}`;
    const verId = `ver_${Date.now()}`;

    const newActivity: ActivityRecord = {
      id: actId,
      userId: currentUser.uid,
      userName: currentUser.name,
      category: payload.category,
      title: payload.title.trim(),
      description: payload.description.trim(),
      quantity: payload.quantity,
      unit: payload.unit,
      estimatedCo2SavedKg,
      pointsPending,
      creditsPending,
      evidenceType: payload.evidenceType,
      evidenceName: payload.evidenceName || 'evidence_upload',
      evidencePreviewUrl: payload.evidencePreviewUrl,
      location: payload.location.trim(),
      city: payload.city.trim(),
      wardNumber: payload.wardNumber.trim(),
      verifierId: verifier.uid,
      verifierName: verifier.name,
      status: 'pending_verification',
      verificationNote: '',
      creditClaimed: false,
      createdAt: now,
      updatedAt: now,
    };

    const newRequest: VerificationRequest = {
      id: verId,
      activityId: actId,
      requesterId: currentUser.uid,
      requesterName: currentUser.name,
      verifierId: verifier.uid,
      verifierName: verifier.name,
      activityTitle: newActivity.title,
      category: newActivity.category,
      description: newActivity.description,
      location: newActivity.location,
      city: newActivity.city,
      wardNumber: newActivity.wardNumber,
      evidenceType: newActivity.evidenceType,
      evidenceName: newActivity.evidenceName,
      evidencePreviewUrl: newActivity.evidencePreviewUrl,
      estimatedCo2SavedKg,
      pointsPending,
      creditsPending,
      status: 'pending',
      reviewerComment: '',
      createdAt: now,
      updatedAt: now,
    };

    const verifierNotification: NotificationItem = {
      id: `notif_${Date.now()}`,
      userId: verifier.uid,
      title: 'New Peer Verification Request',
      message: `${currentUser.name} submitted "${newActivity.title}" (${newActivity.wardNumber}) for verification.`,
      type: 'verification',
      read: false,
      linkSection: 'footprint',
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      activities: [newActivity, ...prev.activities],
      verificationRequests: [newRequest, ...prev.verificationRequests],
      notifications: [verifierNotification, ...prev.notifications],
    }));

    if (isCloudMode && firebaseUser && verifier.uid !== firebaseUser.uid) {
      try {
        await setDoc(doc(db, 'activities', actId), {
          userId: firebaseUser.uid,
          userName: currentUser.name,
          category: newActivity.category,
          title: newActivity.title,
          description: newActivity.description,
          quantity: newActivity.quantity,
          unit: newActivity.unit,
          estimatedCo2SavedKg,
          pointsPending,
          creditsPending,
          evidenceType: newActivity.evidenceType,
          evidenceName: newActivity.evidenceName,
          location: newActivity.location,
          city: newActivity.city,
          wardNumber: newActivity.wardNumber,
          verifierId: verifier.uid,
          verifierName: verifier.name,
          status: 'pending_verification',
          verificationNote: '',
          creditClaimed: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Cloud activity write notice (local demo sync preserved):', err);
      }
    }

    showToast(`Submitted! Verification request automatically sent to ${verifier.name}.`);
  };

  const respondToVerification = async (
    requestId: string,
    decision: 'approved' | 'rejected' | 'info_requested',
    comment: string,
  ) => {
    const req = state.verificationRequests.find((r) => r.id === requestId);
    if (!req) return;

    // Security guard: second user must NOT be the submitter
    if (req.requesterId === currentUser.uid) {
      showToast('Two-user verification rule: you cannot verify your own submission.', 'error');
      return;
    }

    const act = state.activities.find((a) => a.id === req.activityId);
    if (!act) return;

    // Duplicate credit prevention guard
    if (act.creditClaimed || act.status === 'approved' || act.status === 'rejected') {
      showToast('This verification request has already been finalized.', 'error');
      return;
    }

    const now = new Date().toISOString();
    const mappedActivityStatus =
      decision === 'approved' ? 'approved' : decision === 'rejected' ? 'rejected' : 'needs_info';

    const requester = state.users.find((u) => u.uid === req.requesterId);

    setState((prev) => {
      const updatedUsers = prev.users.map((u) => {
        if (decision === 'approved' && u.uid === req.requesterId) {
          return {
            ...u,
            points: u.points + req.pointsPending,
            carbonCredits: Number((u.carbonCredits + req.creditsPending).toFixed(2)),
            carbonScore: Math.min(100, u.carbonScore + 2),
          };
        }
        return u;
      });

      const updatedCommunities = prev.communities.map((c) => {
        if (decision === 'approved' && requester && c.id === requester.communityId) {
          return {
            ...c,
            totalCredits: Number((c.totalCredits + req.creditsPending).toFixed(2)),
            totalCo2SavedKg: Math.round(c.totalCo2SavedKg + req.estimatedCo2SavedKg),
          };
        }
        return c;
      });

      const newTransactions = [...prev.transactions];
      if (decision === 'approved') {
        const alreadyCredited = newTransactions.some(
          (tx) => tx.referenceId === act.id && tx.type === 'earned_activity',
        );
        if (!alreadyCredited) {
          newTransactions.unshift({
            id: `tx_act_${Date.now()}`,
            userId: req.requesterId,
            type: 'earned_activity',
            amountPoints: req.pointsPending,
            amountCredits: req.creditsPending,
            co2DeltaKg: req.estimatedCo2SavedKg,
            referenceId: act.id,
            description: `Peer-Verified by ${currentUser.name}: ${req.activityTitle}`,
            createdAt: now,
          });
        }
      }

      const updatedMonthly =
        decision === 'approved'
          ? prev.monthlySeries.map((m, idx) =>
              idx === prev.monthlySeries.length - 1
                ? {
                    ...m,
                    offsetKg: Math.round(m.offsetKg + req.estimatedCo2SavedKg),
                    creditsEarned: Number((m.creditsEarned + req.creditsPending).toFixed(2)),
                  }
                : m,
            )
          : prev.monthlySeries;

      const notifTitle =
        decision === 'approved'
          ? 'Activity Verified & Credits Awarded'
          : decision === 'rejected'
          ? 'Activity Verification Rejected'
          : 'Additional Information Requested';

      const notifMsg =
        decision === 'approved'
          ? `${currentUser.name} verified "${req.activityTitle}". +${req.creditsPending} Carbon Credits (+${req.pointsPending} pts) awarded!`
          : `${currentUser.name} updated "${req.activityTitle}": ${comment || mappedActivityStatus}`;

      return {
        ...prev,
        users: updatedUsers,
        communities: updatedCommunities,
        monthlySeries: updatedMonthly,
        activities: prev.activities.map((a) =>
          a.id === act.id
            ? {
                ...a,
                status: mappedActivityStatus,
                verificationNote: comment,
                creditClaimed: decision === 'approved',
                updatedAt: now,
              }
            : a,
        ),
        verificationRequests: prev.verificationRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: decision,
                reviewerComment: comment,
                updatedAt: now,
              }
            : r,
        ),
        transactions: newTransactions,
        notifications: [
          {
            id: `notif_${Date.now()}`,
            userId: req.requesterId,
            title: notifTitle,
            message: notifMsg,
            type: decision === 'approved' ? 'credit' : 'verification',
            read: false,
            linkSection: 'footprint',
            createdAt: now,
          },
          ...prev.notifications,
        ],
      };
    });

    if (decision === 'approved') {
      showToast(`Verified! Awarded +${req.creditsPending} Carbon Credits to ${req.requesterName}.`);
    } else if (decision === 'rejected') {
      showToast(`Marked "${req.activityTitle}" as rejected.`, 'info');
    } else {
      showToast(`Requested additional details from ${req.requesterName}.`, 'info');
    }
  };

  const resubmitActivityInfo = (activityId: string, description: string, evidenceName: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === activityId
          ? {
              ...a,
              description,
              evidenceName,
              status: 'pending_verification',
              updatedAt: now,
            }
          : a,
      ),
      verificationRequests: prev.verificationRequests.map((r) =>
        r.activityId === activityId
          ? {
              ...r,
              description,
              evidenceName,
              status: 'pending',
              updatedAt: now,
            }
          : r,
      ),
    }));
    showToast('Additional proof submitted back to your verifier.');
  };

  const redeemReward = async (
    rewardId: string,
  ): Promise<{ ok: boolean; message: string; voucherCode?: string }> => {
    const reward = state.rewards.find((r) => r.id === rewardId);
    if (!reward) return { ok: false, message: 'Reward not found.' };
    if (!reward.available || reward.stock <= 0) {
      showToast('This reward is currently out of stock.', 'error');
      return { ok: false, message: 'Out of stock.' };
    }
    if (currentUser.points < reward.pointsCost) {
      showToast('Insufficient Green Points for this reward.', 'error');
      return { ok: false, message: 'Insufficient Green Points.' };
    }

    const voucherCode = `ECO-${reward.category.slice(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();
    const redemptionId = `red_${Date.now()}`;

    const redemption: RedemptionRecord = {
      id: redemptionId,
      userId: currentUser.uid,
      rewardId: reward.id,
      rewardTitle: reward.title,
      pointsSpent: reward.pointsCost,
      voucherCode,
      status: 'completed',
      createdAt: now,
    };

    const tx: CarbonTransaction = {
      id: `tx_red_${Date.now()}`,
      userId: currentUser.uid,
      type: 'redeemed_reward',
      amountPoints: -reward.pointsCost,
      amountCredits: 0,
      co2DeltaKg: 0,
      referenceId: redemptionId,
      description: `Redeemed: ${reward.title} (${voucherCode})`,
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid ? { ...u, points: u.points - reward.pointsCost } : u,
      ),
      rewards: prev.rewards.map((r) =>
        r.id === reward.id ? { ...r, stock: Math.max(0, r.stock - 1), available: r.stock - 1 > 0 } : r,
      ),
      redemptions: [redemption, ...prev.redemptions],
      transactions: [tx, ...prev.transactions],
      notifications: [
        {
          id: `notif_${Date.now()}`,
          userId: currentUser.uid,
          title: 'Reward Redeemed',
          message: `Voucher ${voucherCode} issued for ${reward.title}.`,
          type: 'reward',
          read: false,
          linkSection: 'rewards',
          createdAt: now,
        },
        ...prev.notifications,
      ],
    }));

    if (isCloudMode && firebaseUser) {
      try {
        await addDoc(collection(db, 'redemptions'), {
          userId: firebaseUser.uid,
          rewardId: reward.id,
          rewardTitle: reward.title,
          pointsSpent: reward.pointsCost,
          voucherCode,
          status: 'completed',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Cloud redemption write notice:', err);
      }
    }

    showToast(`Redeemed ${reward.title}! Code: ${voucherCode}`);
    return { ok: true, message: 'Redeemed successfully', voucherCode };
  };

  const recordQuizAttempt = async (payload: {
    quizId: string;
    quizTitle: string;
    cadence: 'weekly' | 'monthly' | 'yearly';
    score: number;
    totalQuestions: number;
    pointsEarned: number;
    timeTakenSeconds: number;
  }) => {
    const now = new Date().toISOString();
    const attemptId = `qa_${Date.now()}`;
    const creditsEarned = Number((payload.pointsEarned / 100).toFixed(2));

    const attempt: QuizAttempt = {
      id: attemptId,
      userId: currentUser.uid,
      userName: currentUser.name,
      ...payload,
      createdAt: now,
    };

    const tx: CarbonTransaction = {
      id: `tx_quiz_${Date.now()}`,
      userId: currentUser.uid,
      type: 'earned_quiz',
      amountPoints: payload.pointsEarned,
      amountCredits: creditsEarned,
      co2DeltaKg: 0,
      referenceId: attemptId,
      description: `EcoQuiz Arena: ${payload.quizTitle} (${payload.score}/${payload.totalQuestions})`,
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid
          ? {
              ...u,
              points: u.points + payload.pointsEarned,
              carbonCredits: Number((u.carbonCredits + creditsEarned).toFixed(2)),
            }
          : u,
      ),
      quizAttempts: [attempt, ...prev.quizAttempts],
      transactions: [tx, ...prev.transactions],
    }));

    showToast(`Quiz complete! Earned +${payload.pointsEarned} Green Points.`);
  };

  const logDailyStreakCheckin = () => {
    const today = new Date().toISOString().slice(0, 10);
    const existingStreak = currentStreak;
    if (existingStreak.activeDates.includes(today)) {
      showToast('You already completed today’s Eco Streak check-in.', 'info');
      return;
    }

    const nextCurrent = existingStreak.currentStreak + 1;
    const nextLongest = Math.max(existingStreak.longestStreak, nextCurrent);
    const nextDates = [...existingStreak.activeDates, today].slice(-366);
    const milestones = [...existingStreak.unlockedMilestones];
    if (nextCurrent >= 3 && !milestones.includes('3-Day Spark')) milestones.push('3-Day Spark');
    if (nextCurrent >= 7 && !milestones.includes('7-Day Eco Habit')) milestones.push('7-Day Eco Habit');
    if (nextCurrent >= 14 && !milestones.includes('14-Day Canopy Guardian')) milestones.push('14-Day Canopy Guardian');
    if (nextCurrent >= 30 && !milestones.includes('30-Day Net-Zero Hero')) milestones.push('30-Day Net-Zero Hero');

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid ? { ...u, points: u.points + 35 } : u,
      ),
      streaks: {
        ...prev.streaks,
        [currentUser.uid]: {
          userId: currentUser.uid,
          currentStreak: nextCurrent,
          longestStreak: nextLongest,
          lastActiveDate: today,
          activeDates: nextDates,
          unlockedMilestones: milestones,
        },
      },
    }));

    showToast(`Day ${nextCurrent} Streak logged! +35 Green Points bonus.`);
  };

  const createCommunity = (payload: {
    name: string;
    city: string;
    wardNumber: string;
    description: string;
  }) => {
    const id = `comm_${Date.now()}`;
    const newComm: Community = {
      id,
      name: payload.name.trim(),
      city: payload.city.trim(),
      wardNumber: payload.wardNumber.trim(),
      description: payload.description.trim(),
      creatorId: currentUser.uid,
      memberIds: [currentUser.uid],
      memberCount: 1,
      totalCredits: Number(currentUser.carbonCredits.toFixed(1)),
      totalCo2SavedKg: 50,
      achievements: ['Newly Chartered Ward'],
      tasks: [],
      messages: [
        {
          id: `cmsg_${Date.now()}`,
          communityId: id,
          authorId: currentUser.uid,
          authorName: currentUser.name,
          text: `Welcome to ${payload.name}! Let's coordinate our first ward sustainability task.`,
          isAnnouncement: true,
          createdAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      communities: [newComm, ...prev.communities],
      users: prev.users.map((u) => (u.uid === currentUser.uid ? { ...u, communityId: id } : u)),
    }));
    showToast(`Community "${newComm.name}" created!`);
  };

  const joinCommunity = (communityId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid ? { ...u, communityId } : u,
      ),
      communities: prev.communities.map((c) => {
        if (c.id === communityId && !c.memberIds.includes(currentUser.uid)) {
          return {
            ...c,
            memberIds: [...c.memberIds, currentUser.uid],
            memberCount: c.memberCount + 1,
          };
        }
        return c;
      }),
    }));
    showToast('Joined community!');
  };

  const createCommunityTask = (
    communityId: string,
    title: string,
    targetCount: number,
    rewardPoints: number,
  ) => {
    const taskId = `ctask_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      communities: prev.communities.map((c) =>
        c.id === communityId
          ? {
              ...c,
              tasks: [
                {
                  id: taskId,
                  communityId,
                  creatorId: currentUser.uid,
                  creatorName: currentUser.name,
                  title: title.trim(),
                  targetCount: Math.max(1, targetCount),
                  completedCount: 0,
                  rewardPoints: Math.max(10, rewardPoints),
                  evidenceSubmissions: [],
                  createdAt: new Date().toISOString(),
                },
                ...c.tasks,
              ],
            }
          : c,
      ),
    }));
    showToast('Collective community task created!');
  };

  const contributeCommunityTask = (communityId: string, taskId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid ? { ...u, points: u.points + 25 } : u,
      ),
      communities: prev.communities.map((c) => {
        if (c.id !== communityId) return c;
        return {
          ...c,
          totalCredits: Number((c.totalCredits + 0.25).toFixed(2)),
          tasks: c.tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  completedCount: Math.min(task.targetCount, task.completedCount + 1),
                  evidenceSubmissions: [
                    {
                      userName: currentUser.name,
                      note: note.trim() || 'Task progress logged',
                      createdAt: new Date().toISOString(),
                    },
                    ...task.evidenceSubmissions,
                  ],
                }
              : task,
          ),
        };
      }),
    }));
    showToast('Community task progress recorded! +25 Green Points.');
  };

  const sendCommunityMessage = (communityId: string, text: string, isAnnouncement: boolean) => {
    if (!text.trim()) return;
    setState((prev) => ({
      ...prev,
      communities: prev.communities.map((c) =>
        c.id === communityId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: `cmsg_${Date.now()}`,
                  communityId,
                  authorId: currentUser.uid,
                  authorName: currentUser.name,
                  text: text.trim(),
                  isAnnouncement,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : c,
      ),
    }));
  };

  const createTeam = (communityId: string, name: string) => {
    const newTeam: Team = {
      id: `team_${Date.now()}`,
      name: name.trim(),
      communityId,
      captainId: currentUser.uid,
      captainName: currentUser.name,
      memberIds: [currentUser.uid],
      memberCount: 1,
      totalPoints: currentUser.points,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, teams: [newTeam, ...prev.teams] }));
    showToast(`Team "${newTeam.name}" formed!`);
  };

  const joinChallenge = (challengeId: string) => {
    const chal = state.challenges.find((c) => c.id === challengeId);
    if (!chal) return;
    const already = state.participations.some(
      (p) => p.userId === currentUser.uid && p.challengeId === challengeId,
    );
    if (already) return;

    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) =>
        c.id === challengeId ? { ...c, participantsCount: c.participantsCount + 1 } : c,
      ),
      participations: [
        ...prev.participations,
        {
          id: `cp_${Date.now()}`,
          userId: currentUser.uid,
          challengeId,
          progress: 0,
          target: chal.target,
          completed: false,
          updatedAt: new Date().toISOString(),
        },
      ],
    }));
    showToast(`Joined "${chal.title}"!`);
  };

  const incrementChallengeProgress = (challengeId: string) => {
    const chal = state.challenges.find((c) => c.id === challengeId);
    const part = state.participations.find(
      (p) => p.userId === currentUser.uid && p.challengeId === challengeId,
    );
    if (!chal || !part || part.completed) return;

    const nextProg = Math.min(part.target, part.progress + 1);
    const isNowComplete = nextProg >= part.target;
    const now = new Date().toISOString();

    setState((prev) => {
      const nextUsers = prev.users.map((u) =>
        u.uid === currentUser.uid && isNowComplete
          ? {
              ...u,
              points: u.points + chal.rewardPoints,
              carbonCredits: Number((u.carbonCredits + chal.rewardCredits).toFixed(2)),
              achievements: u.achievements.includes(chal.title)
                ? u.achievements
                : [...u.achievements, chal.title],
            }
          : u,
      );

      const nextTx = [...prev.transactions];
      if (isNowComplete) {
        nextTx.unshift({
          id: `tx_chal_${Date.now()}`,
          userId: currentUser.uid,
          type: 'earned_challenge',
          amountPoints: chal.rewardPoints,
          amountCredits: chal.rewardCredits,
          co2DeltaKg: 15,
          referenceId: chal.id,
          description: `Challenge Completed: ${chal.title}`,
          createdAt: now,
        });
      }

      return {
        ...prev,
        users: nextUsers,
        transactions: nextTx,
        participations: prev.participations.map((p) =>
          p.id === part.id
            ? { ...p, progress: nextProg, completed: isNowComplete, updatedAt: now }
            : p,
        ),
      };
    });

    if (isNowComplete) {
      showToast(`Challenge completed! Awarded +${chal.rewardPoints} pts & +${chal.rewardCredits} credits.`);
    } else {
      showToast(`Progress updated (${nextProg}/${part.target})`);
    }
  };

  const upgradeMembership = (plan: MembershipPlan, billingCycle: BillingCycle) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid ? { ...u, membershipPlan: plan, billingCycle } : u,
      ),
    }));
    showToast(`Membership updated to ${plan.replace('_', ' ').toUpperCase()} (Demo Mode)`);
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.uid ? { ...n, read: true } : n,
      ),
    }));
  };

  return (
    <EcoContext.Provider
      value={{
        activeSection,
        setActiveSection,
        language: state.language,
        setLanguage,
        t,
        theme: state.theme,
        toggleTheme,
        currentUser,
        users: state.users,
        firebaseUser,
        authReady,
        isCloudMode,
        geminiAvailable,
        activities: state.activities,
        verificationRequests: state.verificationRequests,
        transactions: state.transactions,
        rewards: state.rewards,
        redemptions: state.redemptions,
        quizAttempts: state.quizAttempts,
        currentStreak,
        communities: state.communities,
        teams: state.teams,
        challenges: state.challenges,
        participations: state.participations,
        notifications: state.notifications.filter((n) => n.userId === currentUser.uid),
        unreadNotificationCount,
        monthlySeries: state.monthlySeries,
        lastBillAnalysis: state.lastBillAnalysis,
        toastMessage,
        clearToast,
        showToast,
        switchDemoUser,
        signInDemo,
        signUpDemo,
        resetPasswordDemo,
        signInWithGoogle,
        signOutAccount,
        updateUserProfile,
        resetDemoState,
        calculateFootprint,
        analyzeElectricityBill,
        submitActivity,
        respondToVerification,
        resubmitActivityInfo,
        redeemReward,
        recordQuizAttempt,
        logDailyStreakCheckin,
        createCommunity,
        joinCommunity,
        createCommunityTask,
        contributeCommunityTask,
        sendCommunityMessage,
        createTeam,
        joinChallenge,
        incrementChallengeProgress,
        upgradeMembership,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </EcoContext.Provider>
  );
}

export function useEco() {
  const ctx = useContext(EcoContext);
  if (!ctx) throw new Error('useEco must be used inside EcoProvider');
  return ctx;
}
