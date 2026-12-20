import type { IDApplication, StoredUser } from '@/types';

const USERS_KEY = 'idworking.users';
const APPLICATIONS_KEY = 'idworking.applications';
const SESSION_KEY = 'idworking.session';

/**
 * Document images live only in memory for the current session and are never
 * written to storage — nothing resembling a real identity document is persisted.
 * Seeded demo records use a fictional sample image that is safe to store.
 */
const ephemeralImages = new Map<string, string>();

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable (e.g. private mode); app keeps working in memory for the session.
  }
}

export function getUsers(): StoredUser[] {
  return read<StoredUser>(USERS_KEY);
}

export function saveUsers(users: StoredUser[]) {
  write(USERS_KEY, users);
}

export function getApplications(): IDApplication[] {
  return read<IDApplication>(APPLICATIONS_KEY).map((app) => ({
    ...app,
    imageDataUrl: app.imageDataUrl ?? ephemeralImages.get(app.id) ?? null,
  }));
}

export function saveApplications(apps: IDApplication[]) {
  write(
    APPLICATIONS_KEY,
    apps.map((app) => ({ ...app, imageDataUrl: null }))
  );
}

export function addApplication(app: IDApplication) {
  if (app.imageDataUrl) ephemeralImages.set(app.id, app.imageDataUrl);
  saveApplications([app, ...getApplications()]);
}

/** Single source of truth for a user's applications, newest first. */
export function getUserApplications(userId: string): IDApplication[] {
  return getApplications()
    .filter((a) => a.userId === userId)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
}

export function getSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSessionUserId(userId: string | null) {
  try {
    if (userId === null) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, userId);
    }
  } catch {
    // Ignore storage errors.
  }
}
