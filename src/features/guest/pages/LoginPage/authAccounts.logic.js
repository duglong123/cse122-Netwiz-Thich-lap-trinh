const ACCOUNTS_KEY = 'netwiz_mpa_registered_accounts_v1';

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPhone = (v) => /^[0-9+\-\s]{9,15}$/.test(v);
export const normalizeAccount = (raw) => String(raw ?? '').trim().toLowerCase();

export async function hashPassword(plain) {
  const text = String(plain ?? '');
  if (globalThis.crypto?.subtle && typeof TextEncoder !== 'undefined') {
    const bytes = new TextEncoder().encode(`netwiz-v3:${text}`);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash when Web Crypto is unavailable (e.g. insecure http context).
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return `fb-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function loadRegisteredAccounts() {
  try {
    const raw = globalThis.localStorage?.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRegisteredAccount(record) {
  const list = loadRegisteredAccounts().filter(
    (item) => normalizeAccount(item.account) !== normalizeAccount(record.account),
  );
  const next = [record, ...list];
  try {
    globalThis.localStorage?.setItem(ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage quota errors */
  }
  return next;
}

export function findRegisteredAccount(account) {
  const key = normalizeAccount(account);
  return loadRegisteredAccounts().find((item) => normalizeAccount(item.account) === key) || null;
}

export function isSeedAccount(state, account) {
  const key = normalizeAccount(account);
  if (!key) return false;
  const seedUsers = [state.demoStudent, state.demoAdmin, ...(state.lecturers || [])].filter(Boolean);
  return seedUsers.some((u) => normalizeAccount(u.email) === key);
}

export function findSeedUser(state, account) {
  const key = normalizeAccount(account);
  if (!key) return null;
  if (state.demoAccounts) {
    return state.demoAccounts.find(user => normalizeAccount(user.email) === key) ?? null;
  }
  if (normalizeAccount(state.demoStudent?.email) === key) return state.demoStudent;
  if (normalizeAccount(state.demoAdmin?.email) === key) return state.demoAdmin;
  return (state.lecturers || []).find((l) => normalizeAccount(l.email) === key) || null;
}
