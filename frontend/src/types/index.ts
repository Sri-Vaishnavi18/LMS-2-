export interface Trade {
  id: string;
  icon: string;
  name: string;
  native: string;
  color: string;
  bg: string;
  jobs: string;
  salary: string;
}

export interface SopStep {
  step: number;
  title: string;
  desc: string;
  icon: string;
}

export interface VisualQuizOption {
  id: string;
  name: string;
  icon: string;
  correct: boolean;
  tag: string;
}

export interface VisualQuiz {
  question: string;
  options: VisualQuizOption[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface SkillTrack {
  id: string;
  title: string;
  titleHi: string;
  tradeId?: string;
  tag: string;
  modules: number;
  progress: number;
  duration: string;
  xp: number;
  icon: string;
  color: string;
  bg: string;
  badge: string;
  activeLesson: string;
  videoUrl?: string;
  sops: SopStep[];
  visualQuiz: VisualQuiz;
  checklist: ChecklistItem[];
}

export interface ShortQuiz {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface ShortVideo {
  id: number;
  title: string;
  trainer: string;
  org: string;
  category: string;
  tradeId?: string;
  categoryColor: string;
  views: string;
  likes: number;
  shares: number;
  audioLang: string;
  availableAudio: string[];
  xpReward: number;
  videoUrl?: string;
  videoBgGradient: string;
  simulatedAnimation: string;
  quiz: ShortQuiz;
}

export interface JobOpportunity {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  badgeRequired: string;
  openings: string;
  type: string;
  tradeId?: string;
  verifiedMatch: number;
  isTradeMatch?: boolean;
}

export interface JobApplicationRecord {
  id: string;
  jobId: string;
  status: string;
  appliedAt: string;
}

export interface ProofSubmissionRecord {
  id: string;
  userId?: string;
  trackId: string;
  trackTitle: string;
  imageData: string;
  notes?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | string;
  xpAwarded: number;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    trade: string;
    idNumber: string;
    city?: string;
  };
}

export interface UserBadge {
  id: string;
  name: string;
  icon: string;
  level: string;
  date: string;
}

export interface UserProfile {
  name: string;
  initials: string;
  phone: string;
  password?: string;
  trade: string;
  tradeId: string;
  idNumber: string;
  city?: string;
  level?: string;
  role?: 'worker' | 'supervisor' | string;
  eShramId?: string;
  kycVerified?: boolean;
  xp: number;
  xpMax: number;
  streak: number;
  safetyScore: number;
  hours: number;
  trackProgress: Record<string, number>;
  activeCourse?: {
    id: string;
    title: string;
    moduleCurrent: number;
    moduleTotal: number;
    moduleTitle: string;
    progress: number;
  };
  badges: UserBadge[];
}

export interface Language {
  code: string;
  name: string;
  native: string;
  region: string;
  flag: string;
}
