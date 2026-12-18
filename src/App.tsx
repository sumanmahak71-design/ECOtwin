import React from 'react';
import { EcoProvider, useEco } from './context/EcoContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { EcoAssistant } from './components/EcoAssistant';
import { OverviewSection } from './sections/OverviewSection';
import { FootprintSection } from './sections/FootprintSection';
import { RewardsSection } from './sections/RewardsSection';
import { QuizSection } from './sections/QuizSection';
import { StreaksSection } from './sections/StreaksSection';
import { CommunitySection } from './sections/CommunitySection';
import { ChallengesSection } from './sections/ChallengesSection';
import { LeaderboardSection } from './sections/LeaderboardSection';
import { MembershipSection } from './sections/MembershipSection';
import { ProfileSection } from './sections/ProfileSection';

function ActiveSectionView() {
  const { activeSection } = useEco();

  switch (activeSection) {
    case 'overview':
      return <OverviewSection />;
    case 'footprint':
      return <FootprintSection />;
    case 'rewards':
      return <RewardsSection />;
    case 'quiz':
      return <QuizSection />;
    case 'streaks':
      return <StreaksSection />;
    case 'community':
      return <CommunitySection />;
    case 'challenges':
      return <ChallengesSection />;
    case 'leaderboard':
      return <LeaderboardSection />;
    case 'membership':
      return <MembershipSection />;
    case 'profile':
      return <ProfileSection />;
    default:
      return <OverviewSection />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <EcoProvider>
        <Layout>
          <ActiveSectionView />
        </Layout>
        <EcoAssistant />
      </EcoProvider>
    </ErrorBoundary>
  );
}
