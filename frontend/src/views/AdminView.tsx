import React, { useEffect, useState } from 'react';
import { SkillTrack, ShortVideo } from '../types';
import { TRADES } from '../data/trades';
import { SKILL_TRACKS } from '../data/skillTracks';
import { SHORTS_DATA } from '../data/shorts';
import { api } from '../services/api';

interface AdminViewProps {
  showToast: (msg: string) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({ showToast }) => {
  const [activeSubTab, setActiveSubTab] = useState<'courses' | 'videos'>('courses');
  const [stats, setStats] = useState({ users: 0, tracks: SKILL_TRACKS.length, shorts: SHORTS_DATA.length, jobs: 0, pendingProofs: 0 });
  const [funnel, setFunnel] = useState<Record<string, number>>({
    onboarding_completed: 0,
    sop_checklist_completed: 0,
    qr_passport_shared: 0,
    job_applied_verified: 0
  });
  const [tracks, setTracks] = useState<SkillTrack[]>(SKILL_TRACKS);
  const [shorts, setShorts] = useState<ShortVideo[]>(SHORTS_DATA);

  // Course / SkillTrack form state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseTitleHi, setCourseTitleHi] = useState('');
  const [courseTradeId, setCourseTradeId] = useState('electrician');
  const [courseTag, setCourseTag] = useState('ROLE-BASED SOP');
  const [courseDuration, setCourseDuration] = useState('35 mins');
  const [courseModules, setCourseModules] = useState(5);
  const [courseXp, setCourseXp] = useState(300);
  const [courseActiveLesson, setCourseActiveLesson] = useState('');
  const [courseVideoUrl, setCourseVideoUrl] = useState('');
  const [courseSopDesc, setCourseSopDesc] = useState('');
  const [uploadingCourseVid, setUploadingCourseVid] = useState(false);

  // Short / Pre-recorded Video form state
  const [videoTitle, setVideoTitle] = useState('');
  const [videoTrainer, setVideoTrainer] = useState('Master Instructor');
  const [videoOrg, setVideoOrg] = useState('Skill India Academy');
  const [videoCategory, setVideoCategory] = useState('Electrical');
  const [videoTradeId, setVideoTradeId] = useState('electrician');
  const [videoLang, setVideoLang] = useState('हिन्दी / English');
  const [videoXp, setVideoXp] = useState(25);
  const [shortVideoUrl, setShortVideoUrl] = useState('');
  const [uploadingShortVid, setUploadingShortVid] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const loadAdminData = async () => {
    const [statsRes, tracksRes, shortsRes, eventsRes] = await Promise.all([
      api.getAdminStats(),
      api.getTracks(),
      api.getShorts(),
      api.getEventsSummary()
    ]);

    if (statsRes.data) setStats(statsRes.data);
    if (tracksRes.data && tracksRes.data.length > 0) setTracks(tracksRes.data);
    if (shortsRes.data && shortsRes.data.length > 0) setShorts(shortsRes.data);
    if (eventsRes.data?.funnel) setFunnel(eventsRes.data.funnel);
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleVideoFileUpload = async (
    file: File,
    setUrl: (url: string) => void,
    setLoading: (val: boolean) => void
  ) => {
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) {
      showToast('Video file is too large (max 40MB).');
      return;
    }
    setLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      const res = await api.uploadVideo(file.name, base64);
      setLoading(false);
      if (res.data?.url) {
        setUrl(res.data.url);
        showToast(`Uploaded ${file.name} to server.`);
      } else {
        // Local object URL fallback if offline
        const blobUrl = URL.createObjectURL(file);
        setUrl(blobUrl);
        showToast(res.error || 'Server offline: using local preview URL.');
      }
    };
    reader.onerror = () => {
      setLoading(false);
      showToast('Failed to read video file.');
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) {
      showToast('Please enter a course title.');
      return;
    }
    setSubmitting(true);
    const tradeObj = TRADES.find(t => t.id === courseTradeId);
    const payload: Partial<SkillTrack> = {
      title: courseTitle.trim(),
      titleHi: (courseTitleHi || courseTitle).trim(),
      tradeId: courseTradeId,
      tag: courseTag.trim() || `${(tradeObj?.name || 'ALL').toUpperCase()} SOP`,
      modules: Number(courseModules) || 4,
      duration: courseDuration.trim() || '30 mins',
      xp: Number(courseXp) || 250,
      icon: tradeObj?.icon || 'school',
      color: tradeObj?.color || '#2563EB',
      bg: tradeObj?.bg || 'rgba(37, 99, 235, 0.12)',
      badge: `${tradeObj?.name || 'All Trades'} Certified`,
      activeLesson: courseActiveLesson.trim() || 'Module 1: Safety & Core Procedure',
      videoUrl: courseVideoUrl.trim() || undefined,
      sops: courseSopDesc.trim()
        ? [{ step: 1, title: 'Core Procedure', desc: courseSopDesc.trim(), icon: 'build' }]
        : undefined
    };

    const res = await api.createAdminTrack(payload);
    setSubmitting(false);

    if (res.data?.track) {
      setTracks(prev => [res.data!.track, ...prev]);
      setStats(prev => ({ ...prev, tracks: prev.tracks + 1 }));
      setCourseTitle('');
      setCourseTitleHi('');
      setCourseActiveLesson('');
      setCourseVideoUrl('');
      setCourseSopDesc('');
      showToast(`Course "${res.data.track.title}" published for ${tradeObj?.name || 'All Trades'}.`);
    } else {
      showToast(res.error || 'Failed to publish course. Ensure backend is running.');
    }
  };

  const handleDeleteCourse = async (id: string) => {
    const res = await api.deleteAdminTrack(id);
    if (res.data?.success) {
      setTracks(prev => prev.filter(t => t.id !== id));
      setStats(prev => ({ ...prev, tracks: Math.max(0, prev.tracks - 1) }));
      showToast('Course removed.');
    } else {
      showToast(res.error || 'Could not remove course.');
    }
  };

  const handleCreateShort = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim()) {
      showToast('Please enter a video title.');
      return;
    }
    setSubmitting(true);
    const res = await api.createAdminShort({
      title: videoTitle.trim(),
      trainer: videoTrainer.trim() || 'Kaushal Pro Instructor',
      org: videoOrg.trim() || 'Skill India Academy',
      category: videoCategory,
      tradeId: videoTradeId,
      audioLang: videoLang,
      xpReward: Number(videoXp) || 25,
      videoUrl: shortVideoUrl.trim() || undefined
    });
    setSubmitting(false);

    if (res.data?.short) {
      setShorts(prev => [res.data!.short, ...prev]);
      setStats(prev => ({ ...prev, shorts: prev.shorts + 1 }));
      setVideoTitle('');
      setShortVideoUrl('');
      showToast(`Video "${res.data.short.title}" published.`);
    } else {
      showToast(res.error || 'Failed to publish video. Ensure backend is running.');
    }
  };

  const handleDeleteShort = async (id: number) => {
    const res = await api.deleteAdminShort(id);
    if (res.data?.success) {
      setShorts(prev => prev.filter(s => s.id !== id));
      setStats(prev => ({ ...prev, shorts: Math.max(0, prev.shorts - 1) }));
      showToast('Video removed.');
    } else {
      showToast(res.error || 'Could not remove video.');
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="mat-icon text-brand-primary text-2xl">admin_panel_settings</span>
            <h2 className="font-headline font-semibold text-xl text-slate-900 dark:text-white">
              Admin Content & Role Portal
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Publish role-specific skill courses, SOP information, and pre-recorded training videos
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08]">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Registered Users</span>
          <span className="font-headline font-semibold text-2xl text-slate-900 dark:text-white tabular-nums">{stats.users}</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08]">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Skill Courses</span>
          <span className="font-headline font-semibold text-2xl text-brand-primary tabular-nums">{tracks.length}</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08]">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Training Videos</span>
          <span className="font-headline font-semibold text-2xl text-emerald-600 dark:text-emerald-400 tabular-nums">{shorts.length}</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08]">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Pending Site Proofs</span>
          <span className="font-headline font-semibold text-2xl text-amber-600 dark:text-amber-400 tabular-nums">{stats.pendingProofs}</span>
        </div>
      </div>

      {/* Funnel Analytics Card */}
      <div className="p-4 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] space-y-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-brand-primary">Core Worker Funnel Metrics</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-white/5">
            <span className="text-slate-500 block">Onboarded</span>
            <span className="font-headline font-bold text-base tabular-nums">{funnel.onboarding_completed || 0}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-white/5">
            <span className="text-slate-500 block">SOPs Completed</span>
            <span className="font-headline font-bold text-base tabular-nums">{funnel.sop_checklist_completed || 0}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-white/5">
            <span className="text-slate-500 block">QR Shared</span>
            <span className="font-headline font-bold text-base tabular-nums">{funnel.qr_passport_shared || 0}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-white/5">
            <span className="text-slate-500 block">Verified Jobs Applied</span>
            <span className="font-headline font-bold text-base tabular-nums">{funnel.job_applied_verified || 0}</span>
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('courses')}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
            activeSubTab === 'courses'
              ? 'bg-brand-primary text-white'
              : 'bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
          }`}
        >
          <span className="mat-icon text-base">school</span>
          <span>Role-Based Courses & SOPs</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('videos')}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
            activeSubTab === 'videos'
              ? 'bg-brand-primary text-white'
              : 'bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
          }`}
        >
          <span className="mat-icon text-base">video_library</span>
          <span>Upload Pre-Recorded Videos</span>
        </button>
      </div>

      {/* 1. ADD ROLE-SPECIFIC COURSE */}
      {activeSubTab === 'courses' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateCourse}
            className="xl:col-span-5 p-5 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] space-y-4 h-fit"
          >
            <h3 className="font-headline font-semibold text-base text-slate-900 dark:text-white">
              Add New Role-Specific Course
            </h3>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                Target User Role / Trade
              </label>
              <select
                value={courseTradeId}
                onChange={e => setCourseTradeId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="all">All Trades (Universal)</option>
                {TRADES.map(tr => (
                  <option key={tr.id} value={tr.id}>{tr.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                Course Title (English)
              </label>
              <input
                type="text"
                required
                value={courseTitle}
                onChange={e => setCourseTitle(e.target.value)}
                placeholder="e.g. 3-Phase Motor Starter Wiring"
                className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                Regional / Native Title (Optional)
              </label>
              <input
                type="text"
                value={courseTitleHi}
                onChange={e => setCourseTitleHi(e.target.value)}
                placeholder="e.g. 3-फेज मोटर स्टार्टर वायरिंग"
                className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">Tag</label>
                <input
                  type="text"
                  value={courseTag}
                  onChange={e => setCourseTag(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">Duration</label>
                <input
                  type="text"
                  value={courseDuration}
                  onChange={e => setCourseDuration(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">XP Reward</label>
                <input
                  type="number"
                  value={courseXp}
                  onChange={e => setCourseXp(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                Modules Count & Active Lesson
              </label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min={1}
                  value={courseModules}
                  onChange={e => setCourseModules(Number(e.target.value))}
                  className="bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={courseActiveLesson}
                  onChange={e => setCourseActiveLesson(e.target.value)}
                  placeholder="Lesson 1: Safety & Setup"
                  className="col-span-2 bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                SOP / Course Information
              </label>
              <textarea
                rows={2}
                value={courseSopDesc}
                onChange={e => setCourseSopDesc(e.target.value)}
                placeholder="Enter step-by-step instructions or safety rules..."
                className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                Upload Pre-recorded Course Video (MP4 / WebM) or Paste URL
              </label>
              <div className="flex flex-col gap-2">
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={e => {
                    const f = e.target.files?.[0];
                    if (f) handleVideoFileUpload(f, setCourseVideoUrl, setUploadingCourseVid);
                  }}
                  className="text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-white/[0.08] file:text-slate-700 dark:file:text-white cursor-pointer"
                />
                <input
                  type="text"
                  value={courseVideoUrl}
                  onChange={e => setCourseVideoUrl(e.target.value)}
                  placeholder={uploadingCourseVid ? 'Uploading video...' : 'Or paste video URL (https://...)'}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || uploadingCourseVid}
              className="w-full py-2.5 rounded-lg bg-brand-primary hover:bg-brand-primary-dark text-white font-medium text-xs transition-colors disabled:opacity-50"
            >
              {submitting ? 'Publishing...' : 'Publish Course to Role'}
            </button>
          </form>

          {/* Existing Courses List */}
          <div className="xl:col-span-7 space-y-3">
            <h3 className="font-headline font-semibold text-base text-slate-900 dark:text-white">
              Published Skill Tracks ({tracks.length})
            </h3>
            <div className="space-y-2.5">
              {tracks.map(tr => (
                <div
                  key={tr.id}
                  className="p-4 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary">
                        {tr.tradeId || 'all'}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">{tr.duration} • +{tr.xp} XP</span>
                      {tr.videoUrl && (
                        <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                          <span className="mat-icon text-xs">videocam</span> Video attached
                        </span>
                      )}
                    </div>
                    <h4 className="font-headline font-semibold text-sm text-slate-900 dark:text-white truncate mt-1">
                      {tr.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{tr.titleHi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(tr.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors shrink-0"
                    title="Delete course"
                  >
                    <span className="mat-icon text-lg">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. UPLOAD PRE-RECORDED TRAINING VIDEOS */}
      {activeSubTab === 'videos' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateShort}
            className="xl:col-span-5 p-5 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] space-y-4 h-fit"
          >
            <h3 className="font-headline font-semibold text-base text-slate-900 dark:text-white">
              Upload Pre-Recorded Training Video
            </h3>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                Video Title
              </label>
              <input
                type="text"
                required
                value={videoTitle}
                onChange={e => setVideoTitle(e.target.value)}
                placeholder="e.g. Safe Scaffolding Lock-Pin Check (60s)"
                className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                  Target User Role
                </label>
                <select
                  value={videoTradeId}
                  onChange={e => setVideoTradeId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="all">All Trades</option>
                  {TRADES.map(tr => (
                    <option key={tr.id} value={tr.id}>{tr.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                  Category
                </label>
                <select
                  value={videoCategory}
                  onChange={e => setVideoCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="Safety First">Safety First</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Construction">Construction</option>
                  <option value="Soft Skills">Soft Skills</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">Trainer</label>
                <input
                  type="text"
                  value={videoTrainer}
                  onChange={e => setVideoTrainer(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">Organization</label>
                <input
                  type="text"
                  value={videoOrg}
                  onChange={e => setVideoOrg(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">Audio Language</label>
                <input
                  type="text"
                  value={videoLang}
                  onChange={e => setVideoLang(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">XP Reward</label>
                <input
                  type="number"
                  value={videoXp}
                  onChange={e => setVideoXp(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                Upload Pre-Recorded Video File (MP4 / WebM)
              </label>
              <div className="flex flex-col gap-2">
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={e => {
                    const f = e.target.files?.[0];
                    if (f) handleVideoFileUpload(f, setShortVideoUrl, setUploadingShortVid);
                  }}
                  className="text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-white/[0.08] file:text-slate-700 dark:file:text-white cursor-pointer"
                />
                <input
                  type="text"
                  value={shortVideoUrl}
                  onChange={e => setShortVideoUrl(e.target.value)}
                  placeholder={uploadingShortVid ? 'Uploading video...' : 'Or paste direct video URL'}
                  className="w-full bg-slate-50 dark:bg-surface-dark-base border border-slate-200 dark:border-white/[0.08] rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || uploadingShortVid}
              className="w-full py-2.5 rounded-lg bg-brand-primary hover:bg-brand-primary-dark text-white font-medium text-xs transition-colors disabled:opacity-50"
            >
              {submitting ? 'Publishing...' : 'Publish Training Video'}
            </button>
          </form>

          {/* Existing Shorts List */}
          <div className="xl:col-span-7 space-y-3">
            <h3 className="font-headline font-semibold text-base text-slate-900 dark:text-white">
              Published Training Videos ({shorts.length})
            </h3>
            <div className="space-y-2.5">
              {shorts.map(sh => (
                <div
                  key={sh.id}
                  className="p-4 rounded-xl bg-white dark:bg-surface-dark-card border border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        {sh.category}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {sh.trainer} • {sh.audioLang}
                      </span>
                      {sh.videoUrl && (
                        <span className="text-[11px] font-medium text-brand-primary flex items-center gap-0.5">
                          <span className="mat-icon text-xs">play_circle</span> Uploaded Video
                        </span>
                      )}
                    </div>
                    <h4 className="font-headline font-semibold text-sm text-slate-900 dark:text-white truncate mt-1">
                      {sh.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteShort(sh.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors shrink-0"
                    title="Delete video"
                  >
                    <span className="mat-icon text-lg">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
