export type NavSection =
  | 'overview'
  | 'footprint'
  | 'rewards'
  | 'quiz'
  | 'streaks'
  | 'community'
  | 'challenges'
  | 'leaderboard'
  | 'membership'
  | 'profile';

export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';
export type MembershipPlan = 'free' | 'green_plus' | 'green_premium';
export type BillingCycle = 'monthly' | 'yearly';

export type ActivityCategory =
  | 'tree_plantation'
  | 'cycling'
  | 'recycling'
  | 'electricity_conservation'
  | 'solar'
  | 'public_transit';

export type EvidenceType = 'photo' | 'video' | 'document';
export type ActivityStatus = 'pending_verification' | 'approved' | 'rejected' | 'needs_info';
export type VerificationStatus = 'pending' | 'approved' | 'rejected' | 'info_requested';

export interface EmissionBreakdown {
  electricity: number;
  transport: number;
  waste: number;
  diet: number;
}

export interface MonthlyEmissionPoint {
  month: string;
  emissionsKg: number;
  offsetKg: number;
  creditsEarned: number;
}

export interface UserAccount {
  uid: string;
  name: string;
  email: string;
  password?: string;
  city: string;
  state: string;
  wardNumber: string;
  points: number;
  carbonCredits: number;
  carbonScore: number;
  monthlyEmissionsKg: number;
  emissionBreakdown: EmissionBreakdown;
  communityId: string;
  membershipPlan: MembershipPlan;
  billingCycle: BillingCycle;
  achievements: string[];
  notifyVerifications: boolean;
  notifyChallenges: boolean;
  notifyCommunity: boolean;
  isDemoAccount: boolean;
  createdAt: string;
}

export interface ActivityRecord {
  id: string;
  userId: string;
  userName: string;
  category: ActivityCategory;
  title: string;
  description: string;
  quantity: number;
  unit: string;
  estimatedCo2SavedKg: number;
  pointsPending: number;
  creditsPending: number;
  evidenceType: EvidenceType;
  evidenceName: string;
  evidencePreviewUrl?: string;
  location: string;
  city: string;
  wardNumber: string;
  verifierId: string;
  verifierName: string;
  status: ActivityStatus;
  verificationNote: string;
  creditClaimed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VerificationRequest {
  id: string;
  activityId: string;
  requesterId: string;
  requesterName: string;
  verifierId: string;
  verifierName: string;
  activityTitle: string;
  category: ActivityCategory;
  description: string;
  location: string;
  city: string;
  wardNumber: string;
  evidenceType: EvidenceType;
  evidenceName: string;
  evidencePreviewUrl?: string;
  estimatedCo2SavedKg: number;
  pointsPending: number;
  creditsPending: number;
  status: VerificationStatus;
  reviewerComment: string;
  createdAt: string;
  updatedAt: string;
}

export interface CarbonTransaction {
  id: string;
  userId: string;
  type: 'earned_activity' | 'earned_quiz' | 'earned_challenge' | 'redeemed_reward' | 'footprint_log';
  amountPoints: number;
  amountCredits: number;
  co2DeltaKg: number;
  referenceId: string;
  description: string;
  createdAt: string;
}

export type RewardCategory = 'stationery' | 'headphones' | 'earbuds' | 'voucher' | 'cashback' | 'cinema';

export interface RewardItem {
  id: string;
  title: string;
  titleHi: string;
  category: RewardCategory;
  pointsCost: number;
  stock: number;
  available: boolean;
  imagePath?: string;
  partnerType: string;
  partnerTypeHi: string;
  description: string;
  descriptionHi: string;
}

export interface RedemptionRecord {
  id: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  pointsSpent: number;
  voucherCode: string;
  status: 'completed' | 'fulfilled';
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  questionHi: string;
  options: string[];
  optionsHi: string[];
  correctIndex: number;
  explanation: string;
  explanationHi: string;
}

export interface QuizContest {
  id: string;
  cadence: 'weekly' | 'monthly' | 'yearly';
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  durationSeconds: number;
  basePoints: number;
  bonusPerCorrect: number;
  prizeSummary: string;
  prizeSummaryHi: string;
  winners: { name: string; score: number; reward: string }[];
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  userId: string;
  userName: string;
  quizId: string;
  quizTitle: string;
  cadence: 'weekly' | 'monthly' | 'yearly';
  score: number;
  totalQuestions: number;
  pointsEarned: number;
  timeTakenSeconds: number;
  createdAt: string;
}

export interface StreakRecord {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  activeDates: string[];
  unlockedMilestones: string[];
}

export interface CommunityTask {
  id: string;
  communityId: string;
  creatorId: string;
  creatorName: string;
  title: string;
  targetCount: number;
  completedCount: number;
  rewardPoints: number;
  evidenceSubmissions: { userName: string; note: string; createdAt: string }[];
  createdAt: string;
}

export interface CommunityMessage {
  id: string;
  communityId: string;
  authorId: string;
  authorName: string;
  text: string;
  isAnnouncement: boolean;
  createdAt: string;
}

export interface Community {
  id: string;
  name: string;
  city: string;
  wardNumber: string;
  description: string;
  creatorId: string;
  memberIds: string[];
  memberCount: number;
  totalCredits: number;
  totalCo2SavedKg: number;
  achievements: string[];
  tasks: CommunityTask[];
  messages: CommunityMessage[];
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  communityId: string;
  captainId: string;
  captainName: string;
  memberIds: string[];
  memberCount: number;
  totalPoints: number;
  createdAt: string;
}

export interface Challenge {
  id: string;
  title: string;
  titleHi: string;
  category: 'plastic_free' | 'cycling' | 'tree_plantation' | 'recycling' | 'electricity';
  mode: 'individual' | 'team';
  description: string;
  descriptionHi: string;
  target: number;
  unit: string;
  unitHi: string;
  rewardPoints: number;
  rewardCredits: number;
  durationLabel: string;
  durationLabelHi: string;
  participantsCount: number;
}

export interface ChallengeParticipation {
  id: string;
  userId: string;
  challengeId: string;
  progress: number;
  target: number;
  completed: boolean;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'verification' | 'credit' | 'challenge' | 'community' | 'reward' | 'system';
  read: boolean;
  linkSection?: NavSection;
  createdAt: string;
}

export interface BillAnalysisResult {
  fileName: string;
  mode: 'gemini' | 'simulated';
  kwh: number;
  co2Kg: number;
  billingMonth: string;
  providerName: string;
  summary: string;
  recommendations: string[];
  analyzedAt: string;
}
