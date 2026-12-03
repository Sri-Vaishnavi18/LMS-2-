import { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { api, clearAuthToken } from '../services/api';
import { enqueueSyncAction, flushSyncQueue, getSyncQueue } from '../services/syncQueue';

export const USER_REGISTRY_KEY = 'LMS_USER_DB_V2';

export const SEED_USERS: Record<string, UserProfile> = {
  "9876543210": {
    name: "Rahul Sharma",
    initials: "RS",
    phone: "9876543210",
    password: "123456",
    trade: "Electrician",
    tradeId: "electrician",
    idNumber: "#LMS-IND-88219",
    city: "Delhi NCR",
    level: "NSQF L4 Certified",
    xp: 2450,
    xpMax: 3000,
    streak: 5,
    safetyScore: 98,
    hours: 142,
    activeCourse: {
      id: "track-electric",
      title: "Industrial MCB & 3-Phase Wiring Diagnostics",
      moduleCurrent: 4,
      moduleTotal: 6,
      moduleTitle: "Earthing Pit Resistance & Arc Flash Rules",
      progress: 75
    },
    trackProgress: {
      'track-safety': 80,
      'track-electric': 75,
      'track-logistics': 40,
      'track-construction': 25,
      'track-finance': 90
    },
    badges: [
      { id: 'arc', name: 'Arc Flash Hero', icon: 'electric_bolt', level: 'Grade A', date: 'Nov 2026' },
      { id: 'pass', name: 'PASS Fire Extinguisher', icon: 'fire_extinguisher', level: 'Certified', date: 'Oct 2026' },
      { id: 'ppe', name: '100% PPE Streak', icon: 'engineering', level: '15 Days', date: 'Nov 2026' },
      { id: 'esic', name: 'Digital Wage & PF', icon: 'account_balance_wallet', level: 'Verified', date: 'Sep 2026' }
    ]
  },
  "9876543211": {
    name: "Priya Das",
    initials: "PD",
    phone: "9876543211",
    password: "123456",
    trade: "Plumber",
    tradeId: "plumber",
    idNumber: "#LMS-IND-54120",
    city: "Bengaluru",
    level: "NSQF L2 Certified",
    xp: 1150,
    xpMax: 2000,
    streak: 3,
    safetyScore: 95,
    hours: 58,
    activeCourse: {
      id: "track-electric",
      title: "Commercial Pipe Fitting & Hydrostatic Testing",
      moduleCurrent: 2,
      moduleTotal: 5,
      moduleTitle: "PPR-C Hot Water Fusion & Joint Inspection",
      progress: 40
    },
    trackProgress: {
      'track-safety': 60,
      'track-electric': 40,
      'track-logistics': 15,
      'track-construction': 10,
      'track-finance': 50
    },
    badges: [
      { id: 'plumb', name: 'Zero-Leak Specialist', icon: 'plumbing', level: 'Grade B', date: 'Oct 2026' },
      { id: 'ppe', name: 'Site PPE Compliance', icon: 'engineering', level: 'Verified', date: 'Nov 2026' }
    ]
  },
  "9876543212": {
    name: "Amit Kumar",
    initials: "AK",
    phone: "9876543212",
    password: "123456",
    trade: "Warehouse Picker",
    tradeId: "warehouse",
    idNumber: "#LMS-IND-32910",
    city: "Mumbai",
    level: "NSQF L2 Certified",
    xp: 850,
    xpMax: 2000,
    streak: 2,
    safetyScore: 92,
    hours: 44,
    activeCourse: {
      id: "track-logistics",
      title: "Forklift Safety, Order Picking & Barcode SOP",
      moduleCurrent: 1,
      moduleTotal: 5,
      moduleTitle: "Pallet Jack Balancing & Barcode Scanner Setup",
      progress: 20
    },
    trackProgress: {
      'track-safety': 50,
      'track-electric': 20,
      'track-logistics': 65,
      'track-construction': 10,
      'track-finance': 40
    },
    badges: [
      { id: 'forklift', name: 'Safe Material Handling', icon: 'inventory_2', level: 'Certified', date: 'Sep 2026' }
    ]
  }
};

export function getStoredUsers(): Record<string, UserProfile> {
  try {
    const raw = localStorage.getItem(USER_REGISTRY_KEY);
    if (!raw) {
      localStorage.setItem(USER_REGISTRY_KEY, JSON.stringify(SEED_USERS));
      return { ...SEED_USERS };
    }
    const parsed = JSON.parse(raw);
    let updated = false;
    for (const [k, v] of Object.entries(SEED_USERS)) {
      if (!parsed[k]) {
        parsed[k] = v;
        updated = true;
      } else if (!parsed[k].trackProgress) {
        parsed[k].trackProgress = v.trackProgress;
        updated = true;
      }
    }
    if (updated) {
      localStorage.setItem(USER_REGISTRY_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return { ...SEED_USERS };
  }
}

export function saveUserToDB(userObj: UserProfile) {
  try {
    const db = getStoredUsers();
    const phoneKey = (userObj.phone || '').replace(/[^0-9]/g, '').slice(-10);
    if (phoneKey) {
      db[phoneKey] = userObj;
      localStorage.setItem(USER_REGISTRY_KEY, JSON.stringify(db));
    }
  } catch (e) {
    console.error('Error saving user to DB', e);
  }
}

export function findUserByPhone(phone: string): UserProfile | null {
  const db = getStoredUsers();
  const phoneKey = (phone || '').replace(/[^0-9]/g, '').slice(-10);
  return db[phoneKey] || null;
}

export function getUserTrackProgress(user: UserProfile | null, trackId: string): number {
  if (!user || !user.trackProgress) return 0;
  const val = user.trackProgress[trackId];
  return typeof val === 'number' ? val : 0;
}

export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserProfile>(SEED_USERS["9876543210"]);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(() => getSyncQueue().length);

  // On mount: initialize localStorage, listen for network/queue events, and check persistent token
  useEffect(() => {
    getStoredUsers();

    const handleOnline = () => {
      setIsOnline(true);
      flushSyncQueue().then(() => {
        setPendingSyncCount(getSyncQueue().length);
      });
    };
    const handleOffline = () => setIsOnline(false);
    const handleQueueUpdate = (e: Event) => {
      const custom = e as CustomEvent<number>;
      setPendingSyncCount(typeof custom.detail === 'number' ? custom.detail : getSyncQueue().length);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('lms-sync-queue-updated', handleQueueUpdate);

    // Always require explicit login on app start/reload
    clearAuthToken();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('lms-sync-queue-updated', handleQueueUpdate);
    };
  }, []);

  const triggerSync = async () => {
    const res = await flushSyncQueue();
    setPendingSyncCount(res.remaining);
    return res;
  };

  const login = (authenticatedUser: UserProfile) => {
    setUser(authenticatedUser);
    setIsLoggedIn(true);
    saveUserToDB(authenticatedUser);
    flushSyncQueue().catch(() => {});
  };

  const logout = () => {
    clearAuthToken();
    setIsLoggedIn(false);
  };

  const awardXP = (amount: number) => {
    setUser(prev => {
      const newXp = prev.xp + amount;
      const updated = { ...prev, xp: newXp };
      saveUserToDB(updated);

      // Sync or queue offline
      api.syncProgress('', 0, amount).then(res => {
        if (res.isOffline) {
          enqueueSyncAction('progress', { trackId: '', progress: 0, xpEarned: amount });
        }
      }).catch(() => {
        enqueueSyncAction('progress', { trackId: '', progress: 0, xpEarned: amount });
      });

      return updated;
    });
  };

  const updateTrackProgress = (trackId: string, newPercent: number) => {
    setUser(prev => {
      const prevProg = prev.trackProgress || {};
      const currentVal = prevProg[trackId] || 0;
      const updatedVal = Math.min(100, Math.max(currentVal, newPercent));
      const updatedProg = { ...prevProg, [trackId]: updatedVal };
      const updated = { ...prev, trackProgress: updatedProg };
      saveUserToDB(updated);

      // Sync or queue offline
      api.syncProgress(trackId, updatedVal, 0).then(res => {
        if (res.isOffline) {
          enqueueSyncAction('progress', { trackId, progress: updatedVal, xpEarned: 0 });
        }
      }).catch(() => {
        enqueueSyncAction('progress', { trackId, progress: updatedVal, xpEarned: 0 });
      });

      return updated;
    });
  };

  return {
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
  };
}
