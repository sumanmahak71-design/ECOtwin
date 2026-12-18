import { Language, NavSection } from '../types/ecotwin';

export interface Translations {
  brandName: string;
  brandTagline: string;
  nav: Record<NavSection, string>;
  common: {
    points: string;
    credits: string;
    co2Saved: string;
    score: string;
    streak: string;
    days: string;
    demoMode: string;
    cloudMode: string;
    switchUser: string;
    notifications: string;
    markAllRead: string;
    noNotifications: string;
    save: string;
    cancel: string;
    submit: string;
    approve: string;
    reject: string;
    requestInfo: string;
    resubmit: string;
    join: string;
    joined: string;
    redeem: string;
    completed: string;
    pending: string;
    approved: string;
    rejected: string;
    needsInfo: string;
    ward: string;
    city: string;
    search: string;
    filterAll: string;
    resetDemo: string;
    lightMode: string;
    darkMode: string;
    english: string;
    hindi: string;
  };
  overview: {
    title: string;
    subtitle: string;
    carbonScoreLabel: string;
    carbonCreditsLabel: string;
    currentStreakLabel: string;
    individualRankLabel: string;
    communityRankLabel: string;
    monthlyEmissionsTitle: string;
    recentActivitiesTitle: string;
    quickActionsTitle: string;
    logActivityBtn: string;
    calculateFootprintBtn: string;
    verifyPeersBtn: string;
    redeemRewardsBtn: string;
    journeyTitle: string;
    journeySteps: string[];
  };
  footprint: {
    title: string;
    subtitle: string;
    tabs: {
      calculator: string;
      billAnalyzer: string;
      submitActivity: string;
      verifications: string;
    };
    calcTitle: string;
    electricityLabel: string;
    transportLabel: string;
    lpgLabel: string;
    wasteLabel: string;
    dietLabel: string;
    calculateBtn: string;
    categoryBreakdown: string;
    billTitle: string;
    billDesc: string;
    uploadBillBtn: string;
    analyzeBillBtn: string;
    submitTitle: string;
    activityCategory: string;
    activityTitle: string;
    activityDesc: string;
    quantityLabel: string;
    evidenceType: string;
    evidenceFile: string;
    locationLabel: string;
    assignVerifier: string;
    submitForVerification: string;
    historyTitle: string;
    incomingVerifications: string;
    outgoingRequests: string;
    verifierHint: string;
  };
  rewards: {
    title: string;
    subtitle: string;
    availablePoints: string;
    availableCredits: string;
    historyTitle: string;
    partnersTitle: string;
    partnersDesc: string;
    outOfStock: string;
    insufficientPoints: string;
    redeemSuccess: string;
  };
  quiz: {
    title: string;
    subtitle: string;
    startQuiz: string;
    timeLeft: string;
    questionOf: string;
    submitAnswer: string;
    nextQuestion: string;
    finishQuiz: string;
    scoreResult: string;
    contestWinners: string;
    recentAttempts: string;
  };
  streaks: {
    title: string;
    subtitle: string;
    currentStreak: string;
    longestStreak: string;
    logTodayBtn: string;
    loggedToday: string;
    calendarTitle: string;
    badgesTitle: string;
  };
  community: {
    title: string;
    subtitle: string;
    createCommunity: string;
    createTask: string;
    createTeam: string;
    tasksTitle: string;
    teamsTitle: string;
    chatTitle: string;
    sendMessage: string;
    announceToggle: string;
    contributeTask: string;
  };
  challenges: {
    title: string;
    subtitle: string;
    logProgress: string;
    individual: string;
    team: string;
  };
  leaderboard: {
    title: string;
    subtitle: string;
    individuals: string;
    communities: string;
    rank: string;
    name: string;
    verifiedCredits: string;
    points: string;
    achievements: string;
  };
  membership: {
    title: string;
    subtitle: string;
    currentPlan: string;
    selectPlan: string;
    demoNote: string;
    monthly: string;
    yearly: string;
  };
  profile: {
    title: string;
    subtitle: string;
    accountMode: string;
    googleSignIn: string;
    signOut: string;
    demoAuthTitle: string;
    signInTab: string;
    signUpTab: string;
    forgotTab: string;
    editProfile: string;
    achievements: string;
    preferences: string;
  };
  ai: {
    title: string;
    placeholder: string;
    welcome: string;
    geminiLive: string;
    localAssistant: string;
    quickPrompts: string[];
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    brandName: 'ECOTWIN',
    brandTagline: 'Community Carbon Dividend',
    nav: {
      overview: 'Overview',
      footprint: 'My Carbon Footprint',
      rewards: 'Green Reward Hub',
      quiz: 'EcoQuiz Arena',
      streaks: 'Eco Streaks',
      community: 'Community',
      challenges: 'Challenges',
      leaderboard: 'Leaderboard',
      membership: 'Green Membership',
      profile: 'Profile & Settings',
    },
    common: {
      points: 'Green Points',
      credits: 'Carbon Credits',
      co2Saved: 'CO₂ Offset',
      score: 'Carbon Score',
      streak: 'Streak',
      days: 'days',
      demoMode: 'Demo Sandbox',
      cloudMode: 'Firebase Live',
      switchUser: 'Switch Demo User',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      noNotifications: 'You are all caught up.',
      save: 'Save Changes',
      cancel: 'Cancel',
      submit: 'Submit',
      approve: 'Approve & Award Credits',
      reject: 'Reject',
      requestInfo: 'Request Info',
      resubmit: 'Update & Resubmit',
      join: 'Join',
      joined: 'Joined',
      redeem: 'Redeem Reward',
      completed: 'Completed',
      pending: 'Pending',
      approved: 'Verified',
      rejected: 'Rejected',
      needsInfo: 'Needs Info',
      ward: 'Ward',
      city: 'City',
      search: 'Search...',
      filterAll: 'All',
      resetDemo: 'Reset Demo Data',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      english: 'English',
      hindi: 'हिन्दी',
    },
    overview: {
      title: 'Sustainability Dividend Overview',
      subtitle: 'Track verified carbon savings, community rankings, and reward momentum.',
      carbonScoreLabel: 'Carbon Score',
      carbonCreditsLabel: 'Verified Carbon Credits',
      currentStreakLabel: 'Current Eco Streak',
      individualRankLabel: 'Individual Rank',
      communityRankLabel: 'Community Rank',
      monthlyEmissionsTitle: 'Monthly Emissions vs Verified Offsets',
      recentActivitiesTitle: 'Recent Environmental Activities',
      quickActionsTitle: 'Quick Actions',
      logActivityBtn: 'Submit Eco Activity',
      calculateFootprintBtn: 'Calculate Footprint',
      verifyPeersBtn: 'Review Peer Queue',
      redeemRewardsBtn: 'Redeem Green Rewards',
      journeyTitle: 'End-to-End Carbon Dividend Flow',
      journeySteps: [
        'Calculate Emissions',
        'Submit Activity',
        'Peer Verification',
        'Earn Carbon Credits',
        'Redeem Rewards',
        'Boost Community Rank',
      ],
    },
    footprint: {
      title: 'My Carbon Footprint & Peer Verification',
      subtitle: 'Measure monthly emissions, analyze utility bills, and earn credits verified by neighbors.',
      tabs: {
        calculator: 'Carbon Calculator',
        billAnalyzer: 'Electricity Bill Analyzer',
        submitActivity: 'Submit Eco Activity',
        verifications: 'Two-User Verification',
      },
      calcTitle: 'Monthly Household Carbon Calculator',
      electricityLabel: 'Monthly Electricity Usage (kWh)',
      transportLabel: 'Monthly Petrol / Diesel Travel (km)',
      lpgLabel: 'LPG Cylinders / Cooking Gas (per month)',
      wasteLabel: 'Unsorted Landfill Waste (kg/month)',
      dietLabel: 'Dietary Footprint Profile',
      calculateBtn: 'Calculate & Update Score',
      categoryBreakdown: 'Category-Wise Emission Analysis',
      billTitle: 'Electricity Bill PDF / Image Analyzer',
      billDesc: 'Upload an electricity bill (PDF, PNG, or JPG) to extract consumption and compute grid CO₂ impact.',
      uploadBillBtn: 'Choose Bill PDF or Image',
      analyzeBillBtn: 'Analyze Electricity Bill',
      submitTitle: 'Submit Environmental Activity for Peer Verification',
      activityCategory: 'Activity Category',
      activityTitle: 'Activity Title',
      activityDesc: 'Details & Impact Notes',
      quantityLabel: 'Quantity / Units',
      evidenceType: 'Proof Type',
      evidenceFile: 'Attach Photo, Video, or Document Proof',
      locationLabel: 'Street / Landmark Location',
      assignVerifier: 'Assign Peer Verifier (Second User)',
      submitForVerification: 'Submit for Two-User Verification',
      historyTitle: 'My Activity Submissions',
      incomingVerifications: 'Incoming Verification Requests (Action Required)',
      outgoingRequests: 'Sent Verification Requests',
      verifierHint: 'Tip: Switch demo users in the top bar to approve or request info as the second user.',
    },
    rewards: {
      title: 'Green Reward Hub',
      subtitle: 'Redeem verified Green Points for sustainable gear, vouchers, cashback, and cinema passes.',
      availablePoints: 'Available Green Points',
      availableCredits: 'Verified Carbon Credits',
      historyTitle: 'Redemption History',
      partnersTitle: 'Sustainability Partner Programs',
      partnersDesc: 'Rewards are funded through municipal sustainability grants and verified local eco-retail partner pools (placeholder partner tiers for demonstration).',
      outOfStock: 'Out of Stock',
      insufficientPoints: 'Need more points',
      redeemSuccess: 'Reward redeemed! Your voucher code is ready below.',
    },
    quiz: {
      title: 'EcoQuiz Arena',
      subtitle: 'Compete in weekly, monthly, and yearly sustainability quizzes to earn bonus Green Points.',
      startQuiz: 'Start Timed Quiz',
      timeLeft: 'Time Left',
      questionOf: 'Question',
      submitAnswer: 'Lock Answer',
      nextQuestion: 'Next Question',
      finishQuiz: 'Finish & Claim Points',
      scoreResult: 'Quiz Completed',
      contestWinners: 'Recent Contest Winners',
      recentAttempts: 'Your Quiz History',
    },
    streaks: {
      title: 'Eco Streaks & Milestones',
      subtitle: 'Build daily low-carbon habits and unlock milestone achievement badges.',
      currentStreak: 'Current Streak',
      longestStreak: 'Longest Streak',
      logTodayBtn: 'Log Daily Green Check-In',
      loggedToday: 'Checked in for today',
      calendarTitle: '30-Day Activity Calendar',
      badgesTitle: 'Milestone Badges',
    },
    community: {
      title: 'Communities & Eco-Teams',
      subtitle: 'Unite your city ward, coordinate collective tasks, and track neighborhood carbon dividends.',
      createCommunity: 'Create Community',
      createTask: 'New Community Task',
      createTeam: 'Create Team',
      tasksTitle: 'Collective Environmental Tasks',
      teamsTitle: 'Active Ward Teams',
      chatTitle: 'Community Chat & Announcements',
      sendMessage: 'Send',
      announceToggle: 'Post as Announcement',
      contributeTask: 'Log Task Progress (+1)',
    },
    challenges: {
      title: 'Individual & Team Challenges',
      subtitle: 'Join time-bound sustainability sprints to multiply verified carbon credits.',
      logProgress: 'Log Progress (+1)',
      individual: 'Individual',
      team: 'Team',
    },
    leaderboard: {
      title: 'Dividend Leaderboard',
      subtitle: 'Top carbon-dividend earners and highest-performing communities.',
      individuals: 'Individual Rankings',
      communities: 'Community Rankings',
      rank: 'Rank',
      name: 'Participant',
      verifiedCredits: 'Verified Credits',
      points: 'Points',
      achievements: 'Badges',
    },
    membership: {
      title: 'Green Membership Plans',
      subtitle: 'Amplify your carbon dividend multiplier and unlock priority verification.',
      currentPlan: 'Current Plan',
      selectPlan: 'Select Plan (Demo)',
      demoNote: 'Demo Flow: Upgrading updates your active plan and credit multiplier immediately without real payment processing.',
      monthly: 'Monthly',
      yearly: 'Yearly (Save 20%)',
    },
    profile: {
      title: 'Profile & Settings',
      subtitle: 'Manage your sustainability identity, accounts, language, theme, and alerts.',
      accountMode: 'Account & Persistence Mode',
      googleSignIn: 'Sign in with Google (Firebase)',
      signOut: 'Sign Out',
      demoAuthTitle: 'Demo Account Access (Sign In / Sign Up / Forgot Password)',
      signInTab: 'Sign In',
      signUpTab: 'Sign Up',
      forgotTab: 'Forgot Password',
      editProfile: 'Edit Profile Details',
      achievements: 'Earned Achievements',
      preferences: 'Language, Theme & Notifications',
    },
    ai: {
      title: 'ECOTWIN AI Assistant',
      placeholder: 'Ask about your credits, or say "Open my rewards"...',
      welcome: 'Hello! I am ECOTWIN AI. Ask about your carbon credits, verification status, or say commands like "Open my profile", "Show my rewards", or "Open carbon calculator".',
      geminiLive: 'Gemini Live',
      localAssistant: 'Smart Local Assistant',
      quickPrompts: [
        'Show my rewards',
        'Open carbon calculator',
        'Open my profile',
        'How do I earn verified credits?',
      ],
    },
  },
  hi: {
    brandName: 'ECOTWIN',
    brandTagline: 'सामुदायिक कार्बन लाभांश',
    nav: {
      overview: 'सारांश डैशबोर्ड',
      footprint: 'मेरा कार्बन फुटप्रिंट',
      rewards: 'ग्रीन रिवॉर्ड हब',
      quiz: 'इको-क्विज़ एरिना',
      streaks: 'इको स्ट्रीक्स',
      community: 'समुदाय और टीम',
      challenges: 'चुनौतियाँ',
      leaderboard: 'लीडरबोर्ड',
      membership: 'ग्रीन मेंबरशिप',
      profile: 'प्रोफ़ाइल और सेटिंग्स',
    },
    common: {
      points: 'ग्रीन पॉइंट्स',
      credits: 'कार्बन क्रेडिट',
      co2Saved: 'CO₂ बचत',
      score: 'कार्बन स्कोर',
      streak: 'स्ट्रीक',
      days: 'दिन',
      demoMode: 'डेमो सैंडबॉक्स',
      cloudMode: 'फ़ायरबेस लाइव',
      switchUser: 'डेमो उपयोगकर्ता बदलें',
      notifications: 'सूचनाएँ',
      markAllRead: 'सभी पढ़ी हुई चिह्नित करें',
      noNotifications: 'कोई नई सूचना नहीं है।',
      save: 'सहेजें',
      cancel: 'रद्द करें',
      submit: 'जमा करें',
      approve: 'स्वीकृत करें और क्रेडिट दें',
      reject: 'अस्वीकार करें',
      requestInfo: 'अतिरिक्त जानकारी माँगें',
      resubmit: 'अपडेट करें और पुनः भेजें',
      join: 'शामिल हों',
      joined: 'जुड़े हुए',
      redeem: 'रिवॉर्ड रिडीम करें',
      completed: 'पूर्ण',
      pending: 'लंबित',
      approved: 'सत्यापित',
      rejected: 'अस्वीकृत',
      needsInfo: 'जानकारी आवश्यक',
      ward: 'वार्ड',
      city: 'शहर',
      search: 'खोजें...',
      filterAll: 'सभी',
      resetDemo: 'डेमो डेटा रीसेट करें',
      lightMode: 'लाइट मोड',
      darkMode: 'डार्क मोड',
      english: 'English',
      hindi: 'हिन्दी',
    },
    overview: {
      title: 'सस्टेनेबिलिटी लाभांश सारांश',
      subtitle: 'सत्यापित कार्बन बचत, सामुदायिक रैंकिंग और रिवॉर्ड प्रगति देखें।',
      carbonScoreLabel: 'कार्बन स्कोर',
      carbonCreditsLabel: 'सत्यापित कार्बन क्रेडिट',
      currentStreakLabel: 'वर्तमान इको स्ट्रीक',
      individualRankLabel: 'व्यक्तिगत रैंक',
      communityRankLabel: 'सामुदायिक रैंक',
      monthlyEmissionsTitle: 'मासिक उत्सर्जन बनाम सत्यापित बचत',
      recentActivitiesTitle: 'हाल की पर्यावरणीय गतिविधियाँ',
      quickActionsTitle: 'त्वरित कार्य',
      logActivityBtn: 'इको गतिविधि जमा करें',
      calculateFootprintBtn: 'फुटप्रिंट की गणना करें',
      verifyPeersBtn: 'सत्यापन कतार देखें',
      redeemRewardsBtn: 'ग्रीन रिवॉर्ड रिडीम करें',
      journeyTitle: 'संपूर्ण कार्बन लाभांश प्रक्रिया',
      journeySteps: [
        'उत्सर्जन की गणना',
        'गतिविधि जमा करें',
        'सहकर्मी सत्यापन',
        'कार्बन क्रेडिट कमाएँ',
        'रिवॉर्ड रिडीम करें',
        'समुदाय रैंक बढ़ाएँ',
      ],
    },
    footprint: {
      title: 'मेरा कार्बन फुटप्रिंट और सहकर्मी सत्यापन',
      subtitle: 'मासिक उत्सर्जन मापें, बिजली बिल का विश्लेषण करें और पड़ोसियों द्वारा सत्यापित क्रेडिट अर्जित करें।',
      tabs: {
        calculator: 'कार्बन कैलकुलेटर',
        billAnalyzer: 'बिजली बिल विश्लेषक',
        submitActivity: 'गतिविधि जमा करें',
        verifications: 'दो-उपयोगकर्ता सत्यापन',
      },
      calcTitle: 'मासिक घरेलू कार्बन कैलकुलेटर',
      electricityLabel: 'मासिक बिजली खपत (kWh)',
      transportLabel: 'मासिक पेट्रोल / डीज़ल यात्रा (km)',
      lpgLabel: 'LPG सिलेंडर / रसोई गैस (प्रति माह)',
      wasteLabel: 'अवर्गीकृत कचरा (kg/माह)',
      dietLabel: 'आहार प्रोफ़ाइल',
      calculateBtn: 'गणना करें और स्कोर अपडेट करें',
      categoryBreakdown: 'श्रेणी-वार उत्सर्जन विश्लेषण',
      billTitle: 'बिजली बिल PDF / छवि विश्लेषक',
      billDesc: 'खपत और CO₂ प्रभाव निकालने के लिए बिजली बिल (PDF, PNG, या JPG) अपलोड करें।',
      uploadBillBtn: 'बिल PDF या छवि चुनें',
      analyzeBillBtn: 'बिजली बिल का विश्लेषण करें',
      submitTitle: 'सहकर्मी सत्यापन के लिए पर्यावरणीय गतिविधि जमा करें',
      activityCategory: 'गतिविधि श्रेणी',
      activityTitle: 'गतिविधि शीर्षक',
      activityDesc: 'विवरण और प्रभाव नोट्स',
      quantityLabel: 'मात्रा / इकाई',
      evidenceType: 'प्रमाण प्रकार',
      evidenceFile: 'फोटो, वीडियो या दस्तावेज़ प्रमाण संलग्न करें',
      locationLabel: 'स्थान / पता',
      assignVerifier: 'सत्यापनकर्ता चुनें (दूसरा उपयोगकर्ता)',
      submitForVerification: 'दो-उपयोगकर्ता सत्यापन के लिए भेजें',
      historyTitle: 'मेरी जमा गतिविधियाँ',
      incomingVerifications: 'प्राप्त सत्यापन अनुरोध (कार्रवाई आवश्यक)',
      outgoingRequests: 'भेजे गए सत्यापन अनुरोध',
      verifierHint: 'सुझाव: दूसरे उपयोगकर्ता के रूप में स्वीकृत करने के लिए शीर्ष बार से डेमो उपयोगकर्ता बदलें।',
    },
    rewards: {
      title: 'ग्रीन रिवॉर्ड हब',
      subtitle: 'इको-स्टेशनरी, हेडफ़ोन, ईयरबड्स, वाउचर, कैशबैक और मूवी टिकट के लिए पॉइंट्स रिडीम करें।',
      availablePoints: 'उपलब्ध ग्रीन पॉइंट्स',
      availableCredits: 'सत्यापित कार्बन क्रेडिट',
      historyTitle: 'रिडेम्पशन इतिहास',
      partnersTitle: 'सस्टेनेबिलिटी पार्टनर कार्यक्रम',
      partnersDesc: 'रिवॉर्ड नगर निगम सस्टेनेबिलिटी अनुदान और सत्यापित स्थानीय इको-पार्टनर पूल द्वारा समर्थित हैं (डेमो पार्टनर श्रेणियाँ)।',
      outOfStock: 'स्टॉक समाप्त',
      insufficientPoints: 'अधिक पॉइंट्स चाहिए',
      redeemSuccess: 'रिवॉर्ड सफलतापूर्वक रिडीम हो गया! आपका वाउचर कोड नीचे है।',
    },
    quiz: {
      title: 'इको-क्विज़ एरिना',
      subtitle: 'बोनस ग्रीन पॉइंट्स कमाने के लिए साप्ताहिक, मासिक और वार्षिक पर्यावरण क्विज़ में भाग लें।',
      startQuiz: 'टाइमर क्विज़ शुरू करें',
      timeLeft: 'शेष समय',
      questionOf: 'प्रश्न',
      submitAnswer: 'उत्तर लॉक करें',
      nextQuestion: 'अगला प्रश्न',
      finishQuiz: 'समाप्त करें और पॉइंट्स लें',
      scoreResult: 'क्विज़ पूर्ण हुआ',
      contestWinners: 'हाल के प्रतियोगिता विजेता',
      recentAttempts: 'आपका क्विज़ इतिहास',
    },
    streaks: {
      title: 'इको स्ट्रीक्स और उपलब्धियाँ',
      subtitle: 'दैनिक हरित आदतें बनाएँ और माइलस्टोन बैज अनलॉक करें।',
      currentStreak: 'वर्तमान स्ट्रीक',
      longestStreak: 'सबसे लंबी स्ट्रीक',
      logTodayBtn: 'आज की ग्रीन उपस्थिति दर्ज करें',
      loggedToday: 'आज की उपस्थिति दर्ज है',
      calendarTitle: '30-दिवसीय गतिविधि कैलेंडर',
      badgesTitle: 'माइलस्टोन बैज',
    },
    community: {
      title: 'समुदाय और इको-टीम',
      subtitle: 'अपने वार्ड को जोड़ें, सामूहिक कार्य बनाएँ और सामुदायिक कार्बन लाभांश बढ़ाएँ।',
      createCommunity: 'समुदाय बनाएँ',
      createTask: 'नया सामुदायिक कार्य',
      createTeam: 'टीम बनाएँ',
      tasksTitle: 'सामूहिक पर्यावरणीय कार्य',
      teamsTitle: 'सक्रिय वार्ड टीमें',
      chatTitle: 'सामुदायिक चैट और घोषणाएँ',
      sendMessage: 'भेजें',
      announceToggle: 'घोषणा के रूप में पोस्ट करें',
      contributeTask: 'कार्य प्रगति दर्ज करें (+1)',
    },
    challenges: {
      title: 'व्यक्तिगत और टीम चुनौतियाँ',
      subtitle: 'सत्यापित कार्बन क्रेडिट बढ़ाने के लिए पर्यावरण चुनौतियों में भाग लें।',
      logProgress: 'प्रगति बढ़ाएँ (+1)',
      individual: 'व्यक्तिगत',
      team: 'टीम',
    },
    leaderboard: {
      title: 'लाभांश लीडरबोर्ड',
      subtitle: 'शीर्ष कार्बन-लाभांश अर्जित करने वाले उपयोगकर्ता और समुदाय।',
      individuals: 'व्यक्तिगत रैंकिंग',
      communities: 'सामुदायिक रैंकिंग',
      rank: 'रैंक',
      name: 'प्रतिभागी',
      verifiedCredits: 'सत्यापित क्रेडिट',
      points: 'पॉइंट्स',
      achievements: 'बैज',
    },
    membership: {
      title: 'ग्रीन मेंबरशिप प्लान',
      subtitle: 'अपने कार्बन लाभांश गुणक को बढ़ाएँ और प्राथमिकता सत्यापन अनलॉक करें।',
      currentPlan: 'वर्तमान प्लान',
      selectPlan: 'प्लान चुनें (डेमो)',
      demoNote: 'डेमो प्रवाह: अपग्रेड करने पर बिना किसी वास्तविक भुगतान के तुरंत आपका प्लान और गुणक अपडेट हो जाता है।',
      monthly: 'मासिक',
      yearly: 'वार्षिक (20% बचत)',
    },
    profile: {
      title: 'प्रोफ़ाइल और सेटिंग्स',
      subtitle: 'अपना खाता, भाषा, थीम, वार्ड विवरण और सूचनाएँ प्रबंधित करें।',
      accountMode: 'खाता और डेटा सिंक मोड',
      googleSignIn: 'Google से साइन इन करें (Firebase)',
      signOut: 'साइन आउट',
      demoAuthTitle: 'डेमो खाता एक्सेस (साइन इन / साइन अप / पासवर्ड रीसेट)',
      signInTab: 'साइन इन',
      signUpTab: 'साइन अप',
      forgotTab: 'पासवर्ड भूल गए',
      editProfile: 'प्रोफ़ाइल संपादित करें',
      achievements: 'अर्जित उपलब्धियाँ',
      preferences: 'भाषा, थीम और सूचनाएँ',
    },
    ai: {
      title: 'ECOTWIN AI सहायक',
      placeholder: 'अपने क्रेडिट के बारे में पूछें या "Open my rewards" लिखें...',
      welcome: 'नमस्ते! मैं ECOTWIN AI हूँ। अपने कार्बन क्रेडिट, सत्यापन स्थिति के बारे में पूछें या "प्रोफ़ाइल खोलें", "रिवॉर्ड दिखाएँ", "कार्बन कैलकुलेटर खोलें" जैसे कमांड दें।',
      geminiLive: 'Gemini लाइव',
      localAssistant: 'स्मार्ट स्थानीय सहायक',
      quickPrompts: [
        'मेरे रिवॉर्ड दिखाएँ',
        'कार्बन कैलकुलेटर खोलें',
        'मेरा प्रोफ़ाइल खोलें',
        'सत्यापित क्रेडिट कैसे मिलते हैं?',
      ],
    },
  },
};
