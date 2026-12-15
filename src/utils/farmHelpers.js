/**
 * Pure domain helpers mirroring Flutter `lib/models/farm_models.dart`
 * and `lib/models/equity_models.dart` 100% identically.
 */

export function parseDate(value) {
  if (!value) return null;
  if (typeof value?.toDate === 'function') return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'number') return new Date(value);
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

export function formatDateTime(value) {
  const d = parseDate(value);
  if (!d) return '—';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDate(value) {
  const d = parseDate(value);
  if (!d) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatLkr(amount, decimals = 2) {
  const num = Number(amount || 0);
  return `LKR ${num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatInt(val) {
  return Math.round(Number(val || 0)).toLocaleString('en-US');
}

export function calculateLoyaltyTier(lifetimeEggs) {
  const eggs = Number(lifetimeEggs || 0);
  if (eggs >= 15000) return 'Platinum';
  if (eggs >= 5000) return 'Gold';
  if (eggs >= 1000) return 'Silver';
  if (eggs >= 1) return 'Bronze';
  return 'None';
}

export function computeEggBagDelta(currentCarryOver, purchasedEggs) {
  const safeCarry = Math.max(0, Number(currentCarryOver || 0));
  const safePurchased = Math.max(0, Number(purchasedEggs || 0));
  const totalEligible = safeCarry + safePurchased;
  return {
    earnedBagEggs: Math.floor(totalEligible / 100),
    newCarryOver: totalEligible % 100,
  };
}

export const LOYALTY_TIERS = [
  {
    name: 'Bronze',
    key: 'bronze',
    subtitle: 'Valued Member',
    minEggs: 1,
    maxEggs: 999,
    requirementText: '1 – 999 Lifetime Eggs • Starts on 1st completed order',
    color: '#E29B63',
    bevelColor: '#E29B63',
    faceColor: '#C67D46',
    emblemColor: '#3B1F0E',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-[#E29B63] dark:border-[#E29B63]/40',
  },
  {
    name: 'Silver',
    key: 'silver',
    subtitle: 'Regular Buyer',
    minEggs: 1000,
    maxEggs: 4999,
    requirementText: '1,000 – 4,999 Lifetime Eggs • ~34+ trays total',
    color: '#E2E8F0',
    bevelColor: '#F1F5F9',
    faceColor: '#CBD5E1',
    emblemColor: '#1E293B',
    badgeBg: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-[#E2E8F0] dark:border-[#F1F5F9]/35',
  },
  {
    name: 'Gold',
    key: 'gold',
    subtitle: 'Trusted Partner',
    minEggs: 5000,
    maxEggs: 14999,
    requirementText: '5,000 – 14,999 Lifetime Eggs • ~167+ trays total',
    color: '#FACC15',
    bevelColor: '#FDE047',
    faceColor: '#EAB308',
    emblemColor: '#3B2506',
    badgeBg: 'bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-950/40 dark:text-[#FACC15] dark:border-[#FDE047]/40',
  },
  {
    name: 'Platinum',
    key: 'platinum',
    subtitle: 'Elite Farm VIP',
    minEggs: 15000,
    maxEggs: null,
    requirementText: '15,000+ Lifetime Eggs • ~500+ trays total',
    color: '#93C5FD',
    bevelColor: '#E0F2FE',
    faceColor: '#94A3B8',
    emblemColor: '#0F172A',
    badgeBg: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-[#93C5FD] dark:border-[#E0F2FE]/40',
  },
];

export function resolveLoyaltyTierMeta(lifetimeEggs = 0, tierOverride = '') {
  const normalized = String(tierOverride || '').trim().toLowerCase();
  const byName = LOYALTY_TIERS.find((t) => t.key === normalized);
  if (byName) return byName;

  const calculated = calculateLoyaltyTier(lifetimeEggs);
  return LOYALTY_TIERS.find((t) => t.name === calculated) || LOYALTY_TIERS[0];
}

export function getLoyaltyProgress(lifetimeEggs = 0, tierOverride = '') {
  const eggs = Math.max(0, Number(lifetimeEggs || 0));
  const currentTier = resolveLoyaltyTierMeta(eggs, tierOverride);
  const currentIndex = LOYALTY_TIERS.findIndex((t) => t.key === currentTier.key);
  const nextTier =
    currentIndex >= 0 && currentIndex < LOYALTY_TIERS.length - 1
      ? LOYALTY_TIERS[currentIndex + 1]
      : null;

  if (!nextTier) {
    return {
      currentTier,
      nextTier: null,
      eggsRemaining: 0,
      progressPercent: 100,
      isStarter: eggs < 1,
    };
  }

  const baseEggs = currentTier.key === 'bronze' ? 0 : currentTier.minEggs;
  const span = Math.max(1, nextTier.minEggs - baseEggs);
  const gained = Math.max(0, eggs - baseEggs);
  const progressPercent = Math.min(100, Math.round((gained / span) * 100));
  const eggsRemaining = Math.max(0, nextTier.minEggs - eggs);

  return {
    currentTier,
    nextTier,
    eggsRemaining,
    progressPercent,
    isStarter: eggs < 1,
  };
}

export function detectRoleType(roleStr) {
  const r = String(roleStr || '').toLowerCase();
  if (r.includes('admin') || r.includes('manager') || r.includes('owner')) {
    return 'admin';
  }
  if (r.includes('shareholder') || r.includes('investor')) {
    return 'shareholder';
  }
  if (r.includes('customer')) {
    return 'customer';
  }
  return 'guest';
}

export function dashboardPathForRole(roleStr) {
  const t = detectRoleType(roleStr);
  if (t === 'admin') return '/admin';
  if (t === 'shareholder') return '/shareholder';
  if (t === 'customer') return '/customer';
  return '/';
}

export function exportCsv(filename, headers, rows) {
  const escape = (val) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function mapFirestoreError(err) {
  const code = err?.code || '';
  if (code === 'permission-denied') {
    return 'Permission denied by Firestore rules. Verify your account role or sign in again.';
  }
  if (code === 'unavailable') {
    return 'Network unavailable. Please check your internet connection and retry.';
  }
  if (code === 'failed-precondition') {
    return 'A Firestore index or precondition is missing. Please retry or contact Admin.';
  }
  return err?.message?.replace(/^Firebase:\s*/i, '') || 'An unexpected error occurred.';
}

export function mapAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase Auth. Check your internet connection.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact Wimalasooriya Farms administration.';
    default:
      return err?.message?.replace(/^Firebase:\s*/i, '').replace(/\s*\(auth\/[^)]+\)\.?/i, '') ||
        'Authentication failed. Please try again.';
  }
}
