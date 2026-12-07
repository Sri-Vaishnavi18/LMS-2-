import React, { useState, lazy, Suspense } from 'react';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { useAudioTTS } from './hooks/useAudioTTS';
import { getTranslations } from './i18n/translations';
import { SkillTrack } from './types';
import { SKILL_TRACKS } from './data/skillTracks';
import { api } from './services/api';

import { TopDeviceBar } from './components/common/TopDeviceBar';
import { DesktopSidebar } from './components/common/DesktopSidebar';
import { BottomNav } from './components/common/BottomNav';
import { Toast } from './components/common/Toast';

import { CoursePlayerModal } from './components/modals/CoursePlayerModal';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { WorkerToolkitModal } from './components/modals/WorkerToolkitModal';

import { HomeView } from './views/HomeView';
import { ShortsView } from './views/ShortsView';
import { CoursesView } from './views/CoursesView';
import { JobsView } from './views/JobsView';
import { LoginPage } from './views/LoginPage';

const WalletView = lazy(() => import('./views/WalletView').then(m => ({ default: m.WalletView })));
const SupervisorView = lazy(() => import('./views/SupervisorView').then(m => ({ default: m.SupervisorView })));
const AdminView = lazy(() => import('./views/AdminView').then(m => ({ default: m.AdminView })));
const PublicVerifyView = lazy(() => import('./views/PublicVerifyView').then(m => ({ default: m.PublicVerifyView })));

export function App() {
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('home');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [activeTrackModal, setActiveTrackModal] = useState<SkillTrack | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [publicVerifyId, setPublicVerifyId] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('verify');
    } catch {
      return null;
    }
  });

  const { theme, toggleTheme } = useTheme();
  const { speak } = useAudioTTS(lang);
  const {
    isLoggedIn,
    user,
    setUser,
    login,
    logout,
    awardXP,
    updateTrackProgress,
    isOnline,
    pendingSyncCount,
    triggerSync
  } = useAuth();

  const t = getTranslations(lang);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Zero-Login Public Employer Verification Route (?verify=#LMS-IND-XXXXX)
  if (publicVerifyId) {
    return (
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs">Loading verification...</div>}>
        <PublicVerifyView
          idNumber={publicVerifyId}
          onGoToLogin={() => {
            setPublicVerifyId(null);
            window.history.replaceState({}, '', window.location.pathname);
          }}
        />
      </Suspense>
    );
  }

  // If not logged in, display full Gateway LoginPage
  if (!isLoggedIn) {
    return (
      <LoginPage
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        t={t}
        onLoginSuccess={(authedUser, isNewUser) => {
          login(authedUser);
          if (authedUser.role === 'admin') {
            setActiveTab('admin');
          } else if (isNewUser) {
            api.trackEvent('onboarding_completed', { tradeId: authedUser.tradeId });
            const matchedTrack =
              SKILL_TRACKS.find(tr => tr.id === authedUser.activeCourse?.id) || SKILL_TRACKS[0];
            setActiveTrackModal(matchedTrack);
          }
        }}
        showToast={showToast}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-light-base dark:bg-surface-dark-base text-slate-900 dark:text-white transition-colors duration-200">
      
      {/* Top Header */}
      <TopDeviceBar
        user={user}
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        onOpenToolkit={() => setToolkitOpen(true)}
        isOnline={isOnline}
        pendingSyncCount={pendingSyncCount}
        onTriggerSync={async () => {
          const res = await triggerSync();
          showToast(res.synced > 0 ? `✅ Synced ${res.synced} offline actions!` : '☁️ Everything is up to date!');
        }}
        onLogout={logout}
        onSpeak={speak}
      />

      <div className="flex-1 flex w-full">
        {/* Desktop Sidebar Navigation */}
        <DesktopSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          t={t}
          isAdmin={user.role === 'admin'}
          onOpenToolkit={() => setToolkitOpen(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 w-full max-w-[1680px]">
          {activeTab === 'home' && (
            <HomeView
              user={user}
              lang={lang}
              t={t}
              onSelectTrack={(tr) => setActiveTrackModal(tr)}
              onOpenShorts={() => setActiveTab('shorts')}
              onOpenWallet={() => setActiveTab('wallet')}
              onOpenJobs={() => setActiveTab('jobs')}
              onSpeak={speak}
            />
          )}

          {activeTab === 'shorts' && (
            <ShortsView
              onAwardXP={awardXP}
              showToast={showToast}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesView
              user={user}
              onSelectTrack={(tr) => setActiveTrackModal(tr)}
              onSpeak={speak}
            />
          )}

          <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading module...</div>}>
            {activeTab === 'wallet' && (
              <WalletView
                user={user}
                setUser={setUser}
                showToast={showToast}
              />
            )}

            {activeTab === 'supervisor' && (
              <SupervisorView showToast={showToast} />
            )}

            {activeTab === 'admin' && (
              <AdminView showToast={showToast} />
            )}
          </Suspense>

          {activeTab === 'jobs' && (
            <JobsView
              user={user}
              onAwardXP={awardXP}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Dock Navigation */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} t={t} isAdmin={user.role === 'admin'} />

      {/* Modals */}
      <CoursePlayerModal
        track={activeTrackModal}
        isOpen={!!activeTrackModal}
        onClose={() => setActiveTrackModal(null)}
        onAwardXP={awardXP}
        onUpdateTrackProgress={updateTrackProgress}
        showToast={showToast}
      />

      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        lang={lang}
        setLang={setLang}
        user={user}
        setUser={setUser}
        showToast={showToast}
      />

      <WorkerToolkitModal
        isOpen={toolkitOpen}
        onClose={() => setToolkitOpen(false)}
        t={t}
      />

      {/* Global Toast */}
      <Toast message={toast} />

    </div>
  );
}

export default App;
