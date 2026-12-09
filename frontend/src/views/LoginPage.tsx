import React, { useState } from 'react';
import { UserProfile } from '../types';
import { TRADES, TRADE_COURSE_MAP } from '../data/trades';
import { findUserByPhone, saveUserToDB } from '../hooks/useAuth';
import { api } from '../services/api';
import { LANGUAGES } from '../i18n/translations';

interface LoginPageProps {
  lang: string;
  setLang: (lang: string) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  t: Record<string, string>;
  onLoginSuccess: (user: UserProfile, isNewUser?: boolean) => void;
  showToast: (msg: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  lang,
  setLang,
  theme,
  toggleTheme,
  t,
  onLoginSuccess,
  showToast
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'admin'>('login');

  // Admin Login & Registration State
  const [adminSubMode, setAdminSubMode] = useState<'login' | 'register'>('login');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminRegName, setAdminRegName] = useState('');
  const [adminRegPhone, setAdminRegPhone] = useState('');
  const [adminRegPassword, setAdminRegPassword] = useState('');
  const [adminRegConfirmPassword, setAdminRegConfirmPassword] = useState('');
  const [adminRegCity, setAdminRegCity] = useState('New Delhi');
  const [adminError, setAdminError] = useState<string | null>(null);
  
  // Existing Login State
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // New Worker Registration State
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [regTrade, setRegTrade] = useState('electrician');
  const [regExp, setRegExp] = useState('fresher');
  const [regCity, setRegCity] = useState('Delhi NCR');
  const [regConsent, setRegConsent] = useState(true);
  const [regError, setRegError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleExistingLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanPhone = (loginPhone || '').replace(/[^0-9]/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
      const msg = 'Please enter a valid 10-digit mobile number';
      setLoginError(msg);
      showToast(`⚠️ ${msg}`);
      return;
    }

    if (!loginPassword || loginPassword.length < 4) {
      const msg = 'Please enter your password (at least 4 characters)';
      setLoginError(msg);
      showToast(`⚠️ ${msg}`);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await api.login(cleanPhone, loginPassword);
      setIsSubmitting(false);

      if (res.user) {
        const userWithLocalPwd = { ...res.user, password: loginPassword };
        saveUserToDB(userWithLocalPwd);
        setLoginError(null);
        showToast(`🎉 Welcome back, ${res.user.name}! (Connected to SQLite DB)`);
        onLoginSuccess(res.user);
        return;
      }

      if (!res.isOffline && res.error) {
        setLoginError(res.error);
        showToast(`❌ ${res.error}`);
        return;
      }
    } catch {
      setIsSubmitting(false);
    }

    // Offline Fallback: verify against local registry
    const found = findUserByPhone(cleanPhone);
    if (!found) {
      const msg = `❌ No worker account registered for +91 ${cleanPhone}. Please switch to "New Worker" tab to register!`;
      setLoginError(msg);
      showToast(msg);
      return;
    }

    if (found.password && found.password !== loginPassword) {
      const msg = '❌ Incorrect password. Please check and try again.';
      setLoginError(msg);
      showToast(msg);
      return;
    }

    setLoginError(null);
    showToast(`🎉 Welcome back, ${found.name}! (Offline Mode)`);
    onLoginSuccess(found);
  };

  const handleRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmedName = regName.trim();
    if (!trimmedName) {
      setRegError('Please enter your full name');
      showToast('⚠️ Please enter your full name');
      return;
    }

    const cleanPhone = (regPhone || '').replace(/[^0-9]/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
      setRegError('Please enter a valid 10-digit mobile number');
      showToast('⚠️ Please enter a valid 10-digit mobile number');
      return;
    }

    if (!regPassword || regPassword.length < 4) {
      setRegError('Password must be at least 4 characters long');
      showToast('⚠️ Password must be at least 4 characters long');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match. Please re-enter.');
      showToast('⚠️ Passwords do not match');
      return;
    }

    const tradeObj = TRADES.find(tr => tr.id === regTrade) || TRADES[0];
    const nsqfLevel = regExp === 'master' ? 'NSQF Lvl 3' : regExp === 'experienced' ? 'NSQF Lvl 2' : 'NSQF Lvl 1';

    setIsSubmitting(true);
    try {
      const res = await api.register({
        name: trimmedName,
        phone: cleanPhone,
        password: regPassword,
        trade: tradeObj.name,
        tradeId: tradeObj.id,
        city: regCity,
        level: nsqfLevel
      });
      setIsSubmitting(false);

      if (res.user) {
        saveUserToDB({ ...res.user, password: regPassword });
        setRegError(null);
        showToast(`🎉 Welcome to LMS, ${trimmedName}! Saved to SQLite database with +100 XP.`);
        onLoginSuccess(res.user, true);
        return;
      }

      if (!res.isOffline && res.error) {
        setRegError(res.error);
        showToast(`⚠️ ${res.error}`);
        return;
      }
    } catch {
      setIsSubmitting(false);
    }

    // Offline Fallback
    const existing = findUserByPhone(cleanPhone);
    if (existing) {
      const msg = `⚠️ Account already exists for +91 ${cleanPhone} (${existing.name}). Please switch to "Existing Worker" to sign in.`;
      setRegError(msg);
      showToast(msg);
      return;
    }

    const nameParts = trimmedName.split(' ').filter(Boolean);
    const initials = nameParts.length > 1
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : trimmedName.slice(0, 2).toUpperCase();

    const randomId = '#LMS-IND-' + Math.floor(10000 + Math.random() * 90000);
    const tradeCourse = TRADE_COURSE_MAP[regTrade] || TRADE_COURSE_MAP.electrician;

    const newUserObj: UserProfile = {
      name: trimmedName,
      initials,
      phone: cleanPhone,
      password: regPassword,
      trade: tradeObj.name,
      tradeId: tradeObj.id,
      idNumber: randomId,
      xp: 100,
      xpMax: 1000,
      streak: 1,
      safetyScore: 100,
      hours: 0,
      city: regCity,
      level: nsqfLevel,
      activeCourse: {
        ...tradeCourse,
        progress: 0
      },
      trackProgress: {
        'track-safety': 0,
        'track-electric': 0,
        'track-logistics': 0,
        'track-construction': 0,
        'track-finance': 0
      },
      badges: [
        { id: 'rookie', name: 'Rookie Learner', icon: 'school', level: 'Level 1', date: 'Joined Today' },
        { id: 'welcome', name: 'Skill India Registered', icon: 'verified', level: 'Verified', date: 'Nov 2026' }
      ]
    };

    saveUserToDB(newUserObj);
    setRegError(null);
    showToast(`🎉 Welcome to LMS, ${trimmedName}! Your profile is ready with +100 XP.`);
    onLoginSuccess(newUserObj, true);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 transition-colors duration-200 bg-surface-light-base dark:bg-surface-dark-base text-slate-900 dark:text-white">
      
      {/* Top Header on Login */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-brand-primary flex items-center justify-center">
            <span className="mat-icon text-white text-xl">bolt</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-headline text-lg font-bold tracking-tight text-slate-900 dark:text-white">Kaushal Pro</span>
              <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400">LMS</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
              {t.tagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-brand-primary transition-all shadow-sm"
          >
            <span className="mat-icon text-lg">{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
          </button>
          <div className="relative">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="appearance-none bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-white rounded-lg px-2.5 py-1.5 pr-7 text-xs font-semibold cursor-pointer"
            >
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {l.flag} {l.native} ({l.name})
                </option>
              ))}
            </select>
            <span className="mat-icon text-xs text-slate-400 absolute right-2 top-2 pointer-events-none">expand_more</span>
          </div>
        </div>
      </div>

      {/* Main Form Card */}
      <div className="w-full max-w-xl mx-auto my-auto rounded-2xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] p-5 sm:p-7 shadow-lg transition-colors">
        
        {/* 3-Mode Switcher Tabs */}
        <div className="grid grid-cols-3 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] mb-4 gap-1">
          <button
            type="button"
            onClick={() => { setAuthMode('login'); setLoginError(null); }}
            className={`py-2 px-2 rounded-lg font-headline font-semibold text-xs transition-all flex items-center justify-center gap-1 ${
              authMode === 'login'
                ? 'bg-white dark:bg-[#1E1F29] text-brand-primary dark:text-white shadow-sm border border-slate-200/80 dark:border-white/10'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">login</span>
            <span className="truncate">Worker Sign In</span>
          </button>
          
          <button
            type="button"
            onClick={() => { setAuthMode('register'); setRegError(null); }}
            className={`py-2 px-2 rounded-lg font-headline font-semibold text-xs transition-all flex items-center justify-center gap-1 ${
              authMode === 'register'
                ? 'bg-brand-primary text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">person_add</span>
            <span className="truncate">New Worker</span>
          </button>

          <button
            type="button"
            onClick={() => { setAuthMode('admin'); setAdminError(null); }}
            className={`py-2 px-2 rounded-lg font-headline font-semibold text-xs transition-all flex items-center justify-center gap-1 ${
              authMode === 'admin'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="mat-icon text-sm">admin_panel_settings</span>
            <span className="truncate">Admin Login</span>
          </button>
        </div>

        {/* TAB 3: ADMIN LOGIN & NEW ADMIN REGISTRATION */}
        {authMode === 'admin' && adminSubMode === 'login' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setAdminError(null);
              if (!adminUsername.trim() || !adminPassword) {
                setAdminError('Please enter admin username/phone and password.');
                return;
              }
              setIsSubmitting(true);
              const res = await api.adminLogin(adminUsername.trim(), adminPassword);
              setIsSubmitting(false);

              if (res.user) {
                saveUserToDB({ ...res.user, password: adminPassword });
                showToast(`Welcome, ${res.user.name}!`);
                onLoginSuccess(res.user);
                return;
              }

              if (res.isOffline) {
                const cleanPhone = adminUsername.trim().replace(/[^0-9]/g, '').slice(-10);
                const localAdmin = cleanPhone ? findUserByPhone(cleanPhone) : null;
                if (localAdmin && localAdmin.role === 'admin' && localAdmin.password === adminPassword) {
                  onLoginSuccess(localAdmin);
                  showToast(`Welcome, ${localAdmin.name}! (Offline Mode)`);
                  return;
                }
              }

              setAdminError(res.error || 'Invalid admin credentials.');
            }}
            className="space-y-4"
          >
            <div className="pb-2 border-b border-slate-100 dark:border-white/[0.08]">
              <h3 className="font-headline font-semibold text-lg text-slate-900 dark:text-white">Admin Portal Login</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage role-based courses, SOPs, and upload pre-recorded training videos.
              </p>
            </div>

            {adminError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                <span className="mat-icon text-lg shrink-0">error</span>
                <span>{adminError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
                Admin Username or Mobile Number
              </label>
              <input
                type="text"
                value={adminUsername}
                onChange={e => { setAdminUsername(e.target.value); setAdminError(null); }}
                placeholder="Enter admin username or 10-digit phone"
                className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                value={adminPassword}
                onChange={e => { setAdminPassword(e.target.value); setAdminError(null); }}
                placeholder="Enter admin password"
                className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-primary"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-lg bg-brand-primary hover:bg-brand-primary-dark text-white font-headline font-semibold text-sm transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In to Admin Portal'}
            </button>

            <button
              type="button"
              onClick={() => { setAdminSubMode('register'); setAdminError(null); }}
              className="w-full text-center text-xs font-bold text-brand-primary hover:underline pt-1"
            >
              New Admin? Create an Admin Account →
            </button>
          </form>
        )}

        {/* TAB 3B: CREATE NEW ADMIN ACCOUNT */}
        {authMode === 'admin' && adminSubMode === 'register' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setAdminError(null);
              const trimmedName = adminRegName.trim();
              const cleanPhone = adminRegPhone.replace(/[^0-9]/g, '').slice(-10);

              if (!trimmedName) {
                setAdminError('Please enter admin full name.');
                return;
              }
              if (cleanPhone.length < 10) {
                setAdminError('Please enter a valid 10-digit mobile number.');
                return;
              }
              if (adminRegPassword.length < 4) {
                setAdminError('Password must be at least 4 characters long.');
                return;
              }
              if (adminRegPassword !== adminRegConfirmPassword) {
                setAdminError('Passwords do not match.');
                return;
              }

              setIsSubmitting(true);
              const res = await api.adminRegister({
                name: trimmedName,
                phone: cleanPhone,
                password: adminRegPassword,
                city: adminRegCity.trim() || 'New Delhi'
              });
              setIsSubmitting(false);

              if (res.user) {
                saveUserToDB({ ...res.user, password: adminRegPassword });
                onLoginSuccess(res.user);
                showToast(`Admin account created for ${res.user.name}!`);
                return;
              }

              if (res.isOffline) {
                const existing = findUserByPhone(cleanPhone);
                if (existing) {
                  setAdminError(`An account already exists for +91 ${cleanPhone}.`);
                  return;
                }
                const parts = trimmedName.split(' ').filter(Boolean);
                const initials = parts.length > 1
                  ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
                  : trimmedName.slice(0, 2).toUpperCase();

                const offlineAdmin: UserProfile = {
                  name: trimmedName,
                  initials,
                  phone: cleanPhone,
                  password: adminRegPassword,
                  trade: 'Administrator',
                  tradeId: 'all',
                  idNumber: '#LMS-ADM-' + Math.floor(10000 + Math.random() * 90000),
                  city: adminRegCity.trim() || 'New Delhi',
                  level: 'System Admin',
                  role: 'admin',
                  xp: 0,
                  xpMax: 1000,
                  streak: 1,
                  safetyScore: 100,
                  hours: 0,
                  trackProgress: {},
                  badges: []
                };
                saveUserToDB(offlineAdmin);
                onLoginSuccess(offlineAdmin);
                showToast(`Admin account created for ${trimmedName}! (Offline Mode)`);
                return;
              }

              setAdminError(res.error || 'Failed to create admin account.');
            }}
            className="space-y-3.5"
          >
            <div className="pb-2 border-b border-slate-100 dark:border-white/[0.08]">
              <h3 className="font-headline font-semibold text-lg text-slate-900 dark:text-white">Create New Admin</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Register a new administrator account to manage courses and training videos.
              </p>
            </div>

            {adminError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                <span className="mat-icon text-lg shrink-0">error</span>
                <span>{adminError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">Admin Full Name</label>
              <input
                type="text"
                value={adminRegName}
                onChange={e => { setAdminRegName(e.target.value); setAdminError(null); }}
                placeholder="Enter full name"
                className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">Mobile Number</label>
                <div className="flex items-center bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3">
                  <span className="text-xs font-bold text-slate-500 mr-2">+91</span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={adminRegPhone}
                    onChange={e => { setAdminRegPhone(e.target.value); setAdminError(null); }}
                    placeholder="10-digit mobile"
                    className="w-full bg-transparent py-2.5 text-sm font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">City / Region</label>
                <input
                  type="text"
                  value={adminRegCity}
                  onChange={e => setAdminRegCity(e.target.value)}
                  placeholder="City"
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">Create Password</label>
                <input
                  type="password"
                  value={adminRegPassword}
                  onChange={e => { setAdminRegPassword(e.target.value); setAdminError(null); }}
                  placeholder="Min 4 characters"
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">Confirm Password</label>
                <input
                  type="password"
                  value={adminRegConfirmPassword}
                  onChange={e => { setAdminRegConfirmPassword(e.target.value); setAdminError(null); }}
                  placeholder="Re-enter password"
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-lg bg-brand-primary hover:bg-brand-primary-dark text-white font-headline font-semibold text-sm transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Creating Admin...' : 'Create Admin Account'}
            </button>

            <button
              type="button"
              onClick={() => { setAdminSubMode('login'); setAdminError(null); }}
              className="w-full text-center text-xs font-bold text-brand-primary hover:underline pt-1"
            >
              Already have an Admin account? Sign In →
            </button>
          </form>
        )}

        {/* TAB 1: EXISTING LOGIN */}
        {authMode === 'login' && (
          <form onSubmit={handleExistingLogin} className="space-y-4">
            <div className="pb-2 border-b border-slate-100 dark:border-white/10">
              <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-white">{t.authSignInTitle}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.authSignInSubtitle}</p>
            </div>

            {loginError && (
              <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2 animate-shake">
                <span className="mat-icon text-lg shrink-0">error</span>
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t.mobileLabel}</label>
              <div className="flex items-center h-14 w-full rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 px-3">
                <span className="pr-2 text-sm font-bold border-r border-slate-200 dark:border-white/10 mr-2">+91</span>
                <input
                  type="tel"
                  maxLength={10}
                  value={loginPhone}
                  onChange={(e) => { setLoginPhone(e.target.value); setLoginError(null); }}
                  placeholder={t.mobilePlaceholder}
                  className="w-full bg-transparent text-sm font-mono tracking-widest focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t.passwordLabel || 'Password'}</label>
              <div className="flex items-center h-14 w-full rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 px-3">
                <span className="mat-icon text-slate-400 text-lg mr-2">lock</span>
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => { setLoginPassword(e.target.value); setLoginError(null); }}
                  placeholder={t.passwordPlaceholder || 'Enter your password'}
                  className="w-full bg-transparent text-sm font-medium focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(prev => !prev)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                  aria-label="Toggle password visibility"
                >
                  <span className="mat-icon text-lg">{showLoginPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl bg-brand-primary hover:bg-brand-primary-dark text-white font-headline font-bold text-sm hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>{isSubmitting ? 'Signing In...' : t.verifyOtp}</span>
              <span className="mat-icon text-lg">arrow_forward</span>
            </button>

            <button
              type="button"
              onClick={() => { setAuthMode('register'); setRegError(null); }}
              className="w-full text-center text-xs font-bold text-brand-primary hover:underline mt-2"
            >
              {t.noAccountRegisterLink}
            </button>
          </form>
        )}

        {/* TAB 2: NEW WORKER REGISTRATION */}
        {authMode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="pb-2 border-b border-slate-100 dark:border-white/10">
              <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-white">{t.authRegTitle}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.authRegSubtitle}</p>
            </div>

            {regError && (
              <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2 animate-shake">
                <span className="mat-icon text-lg shrink-0">error</span>
                <span>{regError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t.fullNameLabel}</label>
              <input
                type="text"
                value={regName}
                onChange={(e) => { setRegName(e.target.value); setRegError(null); }}
                placeholder={t.fullNamePlaceholder}
                className="w-full h-12 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 px-3 text-sm font-medium focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t.mobileLabel}</label>
              <div className="flex items-center h-12 w-full rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 px-3">
                <span className="pr-2 text-sm font-bold border-r border-slate-200 dark:border-white/10 mr-2">+91</span>
                <input
                  type="tel"
                  maxLength={10}
                  value={regPhone}
                  onChange={(e) => { setRegPhone(e.target.value); setRegError(null); }}
                  placeholder={t.mobilePlaceholder}
                  className="w-full bg-transparent text-sm font-mono tracking-widest focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t.createPasswordLabel || 'Create Password (min 4 chars)'}</label>
                <div className="flex items-center h-12 w-full rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 px-3">
                  <span className="mat-icon text-slate-400 text-lg mr-2">lock</span>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => { setRegPassword(e.target.value); setRegError(null); }}
                    placeholder="Create password"
                    className="w-full bg-transparent text-sm font-medium focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(prev => !prev)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                    aria-label="Toggle create password visibility"
                  >
                    <span className="mat-icon text-lg">{showRegPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Confirm Password</label>
                <div className={`flex items-center h-12 w-full rounded-2xl bg-slate-50 dark:bg-white/5 border px-3 transition-colors ${
                  regConfirmPassword && regPassword !== regConfirmPassword
                    ? 'border-red-500/60'
                    : regConfirmPassword && regPassword === regConfirmPassword
                    ? 'border-brand-verified/60'
                    : 'border-slate-200 dark:border-white/15'
                }`}>
                  <span className="mat-icon text-slate-400 text-lg mr-2">lock_reset</span>
                  <input
                    type={showRegConfirmPassword ? 'text' : 'password'}
                    value={regConfirmPassword}
                    onChange={(e) => { setRegConfirmPassword(e.target.value); setRegError(null); }}
                    placeholder="Re-enter password"
                    className="w-full bg-transparent text-sm font-medium focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword(prev => !prev)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                    aria-label="Toggle confirm password visibility"
                  >
                    <span className="mat-icon text-lg">{showRegConfirmPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>
            </div>
            {regConfirmPassword && (
              <p className={`text-[11px] font-semibold ${regPassword === regConfirmPassword ? 'text-brand-verified' : 'text-red-500'}`}>
                {regPassword === regConfirmPassword ? '✓ Passwords match' : '✕ Passwords do not match'}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t.tradeLabel}</label>
                <select
                  value={regTrade}
                  onChange={(e) => setRegTrade(e.target.value)}
                  className="w-full h-11 rounded-2xl bg-slate-50 dark:bg-[#1E1F29] border border-slate-200 dark:border-white/15 px-2.5 text-xs font-bold"
                >
                  {TRADES.map(tr => (
                    <option key={tr.id} value={tr.id}>{tr.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t.cityLabel}</label>
                <input
                  type="text"
                  value={regCity}
                  onChange={(e) => setRegCity(e.target.value)}
                  className="w-full h-11 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 px-3 text-xs font-medium"
                />
              </div>
            </div>

            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="consentCheck"
                checked={regConsent}
                onChange={(e) => setRegConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-brand-primary accent-brand-primary"
              />
              <label htmlFor="consentCheck" className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight cursor-pointer">
                {t.consentText}
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-brand-primary hover:bg-brand-primary-dark text-white font-headline font-bold text-sm hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <span>{t.createAccountBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => { setAuthMode('login'); setLoginError(null); }}
              className="w-full text-center text-xs font-bold text-brand-primary hover:underline mt-1"
            >
              {t.alreadyAccountLoginLink}
            </button>
          </form>
        )}

      </div>

      <div className="text-center text-[11px] text-slate-400 py-2">
        © 2026 LMS Pro • National Skill Development Mission
      </div>

    </div>
  );
};
