import { UserProfile, SkillTrack, ShortVideo, JobOpportunity, UserBadge, JobApplicationRecord, ProofSubmissionRecord } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const AUTH_TOKEN_KEY = 'LMS_AUTH_TOKEN';

export function getAuthToken(): string | null {
  try {
    return sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  try {
    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch (e) {
    console.error('Failed to save auth token', e);
  }
}

export function clearAuthToken(): void {
  try {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch (e) {
    console.error('Failed to clear auth token', e);
  }
}

/**
 * Normalizes backend User record to frontend UserProfile interface
 */
export function normalizeUserProfile(raw: any): UserProfile {
  const badges: UserBadge[] = Array.isArray(raw.badges)
    ? raw.badges.map((b: any) => ({
        id: b.badgeId || b.id || 'badge',
        name: b.name || '',
        icon: b.icon || 'verified',
        level: b.level || 'Certified',
        date: b.date || 'Recent'
      }))
    : [];

  const trackProgress = typeof raw.trackProgress === 'string'
    ? JSON.parse(raw.trackProgress || '{}')
    : (raw.trackProgress || {});

  const activeCourse = typeof raw.activeCourse === 'string'
    ? JSON.parse(raw.activeCourse || '{}')
    : raw.activeCourse;

  return {
    name: raw.name || '',
    initials: raw.initials || (raw.name ? raw.name.slice(0, 2).toUpperCase() : 'WK'),
    phone: raw.phoneNumber || raw.phone || '',
    trade: raw.trade || 'General Worker',
    tradeId: raw.tradeId || 'electrician',
    idNumber: raw.idNumber || '#LMS-IND-00000',
    city: raw.city || 'Delhi NCR',
    level: raw.level || 'NSQF L1 Certified',
    role: raw.role || 'worker',
    eShramId: raw.eShramId || undefined,
    kycVerified: !!raw.kycVerified,
    xp: typeof raw.xp === 'number' ? raw.xp : 100,
    xpMax: typeof raw.xpMax === 'number' ? raw.xpMax : 1000,
    streak: typeof raw.streak === 'number' ? raw.streak : 1,
    safetyScore: typeof raw.safetyScore === 'number' ? raw.safetyScore : 100,
    hours: typeof raw.hours === 'number' ? raw.hours : 0,
    activeCourse: activeCourse || {
      id: "track-safety",
      title: "Workplace Safety & PPE Standard",
      moduleCurrent: 1,
      moduleTotal: 5,
      moduleTitle: "Basic Equipment Safety",
      progress: 0
    },
    trackProgress,
    badges
  };
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: string | null; isOffline?: boolean }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000); // 4s timeout for fast offline fallback

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    const json = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        data: null,
        error: json?.error || `Server responded with HTTP ${res.status}`
      };
    }

    return { data: json, error: null };
  } catch (err: any) {
    clearTimeout(timeoutId);
    return {
      data: null,
      error: err?.message || 'Network unreachable',
      isOffline: true
    };
  }
}

export const api = {
  // Auth
  async login(phone: string, password: string) {
    const res = await request<{ success: boolean; token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password })
    });

    if (res.data?.token) {
      setAuthToken(res.data.token);
    }

    return {
      ...res,
      user: res.data?.user ? normalizeUserProfile(res.data.user) : null
    };
  },

  async register(payload: {
    name: string;
    phone: string;
    password: string;
    trade: string;
    tradeId: string;
    city: string;
    level: string;
  }) {
    const res = await request<{ success: boolean; token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (res.data?.token) {
      setAuthToken(res.data.token);
    }

    return {
      ...res,
      user: res.data?.user ? normalizeUserProfile(res.data.user) : null
    };
  },

  // Users
  async getProfile() {
    const res = await request<any>('/users/me');
    return {
      ...res,
      user: res.data ? normalizeUserProfile(res.data) : null
    };
  },

  async updateProfile(updates: { trade?: string; tradeId?: string; city?: string; role?: string }) {
    const res = await request<any>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return {
      ...res,
      user: res.data ? normalizeUserProfile(res.data) : null
    };
  },

  async linkKyc(eShramId: string) {
    const res = await request<{ success: boolean; message: string; user: any }>('/users/kyc', {
      method: 'POST',
      body: JSON.stringify({ eShramId })
    });
    return {
      ...res,
      user: res.data?.user ? normalizeUserProfile(res.data.user) : null
    };
  },

  // Learning
  async getTracks() {
    return request<SkillTrack[]>('/learning/tracks');
  },

  async getTrack(id: string) {
    return request<SkillTrack>(`/learning/tracks/${id}`);
  },

  async syncProgress(trackId: string, progress: number, xpEarned: number = 0) {
    const res = await request<{ success: boolean; user: any }>('/learning/progress/sync', {
      method: 'POST',
      body: JSON.stringify({ trackId, progress, xpEarned })
    });

    return {
      ...res,
      user: res.data?.user ? normalizeUserProfile(res.data.user) : null
    };
  },

  async getShorts() {
    return request<ShortVideo[]>('/learning/shorts');
  },

  async submitProof(payload: { trackId: string; trackTitle: string; imageData: string; notes?: string }) {
    return request<{ success: boolean; message: string; proof: ProofSubmissionRecord }>('/learning/proof', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async getProofs() {
    return request<ProofSubmissionRecord[]>('/learning/proofs');
  },

  // Jobs
  async getJobs(tradeId?: string, city?: string) {
    const params = new URLSearchParams();
    if (tradeId) params.set('tradeId', tradeId);
    if (city) params.set('city', city);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<JobOpportunity[]>(`/jobs${qs}`);
  },

  async getMyApplications() {
    return request<JobApplicationRecord[]>('/jobs/applications');
  },

  async applyJob(jobId: string) {
    return request<{ success: boolean; message: string; jobId: string; company: string }>(
      `/jobs/${jobId}/apply`,
      { method: 'POST' }
    );
  },

  // Passport
  async verifyPassport(idNumber: string) {
    return request<any>(`/passport/verify/${encodeURIComponent(idNumber)}`);
  },

  // Supervisor Portal
  async getSupervisorWorkers() {
    return request<any[]>('/supervisor/workers');
  },

  async getSupervisorProofs() {
    return request<ProofSubmissionRecord[]>('/supervisor/proofs');
  },

  async reviewProof(proofId: string, status: 'Approved' | 'Rejected') {
    return request<{ success: boolean; proof: ProofSubmissionRecord }>(
      `/supervisor/proofs/${proofId}/review`,
      {
        method: 'POST',
        body: JSON.stringify({ status })
      }
    );
  },

  // Admin Portal
  async adminLogin(username: string, password: string) {
    const res = await request<{ success: boolean; token: string; user: any }>('/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    if (res.data?.token && res.data?.user) {
      setAuthToken(res.data.token);
      return { user: normalizeUserProfile(res.data.user), error: null };
    }
    return { user: null, error: res.error, isOffline: res.isOffline };
  },

  async adminRegister(payload: { name: string; phone: string; password: string; city?: string }) {
    const res = await request<{ success: boolean; token: string; user: any }>('/auth/admin-register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (res.data?.token && res.data?.user) {
      setAuthToken(res.data.token);
      return { user: normalizeUserProfile(res.data.user), error: null };
    }
    return { user: null, error: res.error, isOffline: res.isOffline };
  },

  async getAdminStats() {
    return request<{ users: number; tracks: number; shorts: number; jobs: number; pendingProofs: number }>('/admin/stats');
  },

  async uploadVideo(filename: string, base64Data: string) {
    return request<{ success: boolean; url: string; filename: string; sizeBytes: number }>('/admin/upload-video', {
      method: 'POST',
      body: JSON.stringify({ filename, base64Data })
    });
  },

  async createAdminTrack(payload: Partial<SkillTrack>) {
    return request<{ success: boolean; track: SkillTrack }>('/admin/tracks', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async deleteAdminTrack(id: string) {
    return request<{ success: boolean }>(`/admin/tracks/${id}`, {
      method: 'DELETE'
    });
  },

  async createAdminShort(payload: Partial<ShortVideo>) {
    return request<{ success: boolean; short: ShortVideo }>('/admin/shorts', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async deleteAdminShort(id: number) {
    return request<{ success: boolean }>(`/admin/shorts/${id}`, {
      method: 'DELETE'
    });
  },

  // Server-Side XP Integrity
  async completeStepServer(trackId: string, action: 'checklist' | 'quiz' | 'lesson' | 'short_quiz', progress?: number) {
    const res = await request<{ success: boolean; xpAwarded: number; user: any }>('/learning/complete-step', {
      method: 'POST',
      body: JSON.stringify({ trackId, action, progress })
    });
    return {
      ...res,
      user: res.data?.user ? normalizeUserProfile(res.data.user) : null
    };
  },

  // Cryptographically Signed Skill Passports
  async signPassport(idNumber: string) {
    return request<{ success: boolean; token: string }>(`/passport/sign/${encodeURIComponent(idNumber)}`);
  },

  async verifyPassportToken(token: string) {
    return request<any>('/passport/verify-token', {
      method: 'POST',
      body: JSON.stringify({ token })
    });
  },

  // Supervisor Morning Toolbox Talk
  async logToolboxTalk(payload: { supervisorName?: string; topic: string; siteLocation?: string; workerIds: string[] }) {
    return request<{ success: boolean; message: string; log: any }>('/supervisor/toolbox-talk', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async getToolboxTalks() {
    return request<any[]>('/supervisor/toolbox-talks');
  },

  // Funnel Analytics Events
  async trackEvent(eventName: string, metadata?: Record<string, any>) {
    return request<{ success: boolean }>('/events', {
      method: 'POST',
      body: JSON.stringify({ eventName, metadata })
    }).catch(() => ({ data: null, error: null, isOffline: true }));
  },

  async getEventsSummary() {
    return request<{ totalEvents: number; funnel: Record<string, number>; recent: any[] }>('/events/summary');
  }
};
