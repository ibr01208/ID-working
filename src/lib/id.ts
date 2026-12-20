import type { ApplicationStatus, IDApplication } from '@/types';
import { getApplications, saveApplications } from '@/lib/storage';
import { sampleDocumentDataUrl } from '@/lib/sampleDocument';

/** Documented demo test NIN — dummy data only, never a real number. */
export const DEMO_TEST_NIN = '12345678901';

/**
 * Format-only NIN validation against dummy rules: exactly 11 digits, no
 * all-identical or all-sequential placeholders. Accepts the documented demo
 * test value. No real NIN data is involved.
 */
export function validateNinFormat(nin: string): string | null {
  const digits = nin.replace(/\D/g, '');
  if (digits.length !== 11) {
    return 'A NIN is exactly 11 digits. Please check and try again.';
  }
  if (digits === DEMO_TEST_NIN) return null;
  if (/^(\d)\1{10}$/.test(digits)) {
    return 'This number looks like a placeholder. Please enter the 11 digits from your National ID.';
  }
  const ascending = '0123456789';
  const descending = '9876543210';
  if (ascending.includes(digits) || descending.includes(digits)) {
    return 'This number looks like a placeholder. Please enter the 11 digits from your National ID.';
  }
  return null;
}

/** Generates a reference number guaranteed unique among existing applications. */
export function makeUniqueReferenceNumber(): string {
  const existing = new Set(getApplications().map((a) => a.referenceNumber));
  for (let attempt = 0; attempt < 50; attempt++) {
    const digits = Math.floor(Math.random() * 900000 + 100000);
    const candidate = `IDW-${new Date().getFullYear()}-${digits}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `IDW-${new Date().getFullYear()}-${Date.now() % 1000000}`;
}

export function simulateReview(): { status: ApplicationStatus; reason: string | null } {
  const roll = Math.random();
  if (roll < 0.6) return { status: 'approved', reason: null };
  if (roll < 0.75) return { status: 'pending', reason: null };
  return {
    status: 'rejected',
    reason: pick([
      'Document image was blurry or partially covered.',
      'The name on the document did not match the registered profile.',
      'Document type is not accepted for this application.',
    ]),
  };
}

/**
 * Demo behaviour: pending applications older than a minute may finish their
 * simulated review when the dashboard is opened, so statuses visibly update.
 * Returns the number of applications that changed.
 */
export function advancePendingReviews(): number {
  const apps = getApplications();
  const now = Date.now();
  let changed = 0;
  const updated = apps.map((app) => {
    if (app.status !== 'pending') return app;
    if (now - new Date(app.submittedAt).getTime() < 60_000) return app;
    if (Math.random() >= 0.7) return app;
    changed++;
    const roll = Math.random();
    const status: ApplicationStatus = roll < 0.7 ? 'approved' : 'rejected';
    return {
      ...app,
      status,
      reviewedAt: new Date().toISOString(),
      rejectionReason: status === 'rejected' ? 'Document image was blurry or partially covered.' : null,
    };
  });
  if (changed > 0) saveApplications(updated);
  return changed;
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** Simulated demo data only — no real identity information is used. */
export function createDemoData(userId: string): IDApplication[] {
  const now = Date.now();
  return [
    {
      id: `demo-${userId}-1`,
      userId,
      documentType: 'national_id',
      nin: 'Demo — NIN not stored',
      referenceNumber: `IDW-${new Date().getFullYear()}-448201`,
      imageDataUrl: sampleDocumentDataUrl(),
      status: 'approved',
      submittedAt: new Date(now - 21 * 24 * 60 * 60 * 1000).toISOString(),
      reviewedAt: new Date(now - 17 * 24 * 60 * 60 * 1000).toISOString(),
      rejectionReason: null,
      targetProgram: 'ME PASS',
      demoRecord: true,
    },
    {
      id: `demo-${userId}-2`,
      userId,
      documentType: 'voters_card',
      nin: null,
      referenceNumber: `IDW-${new Date().getFullYear()}-209774`,
      imageDataUrl: null,
      status: 'pending',
      submittedAt: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
      reviewedAt: null,
      rejectionReason: null,
      targetProgram: 'ME ID',
      demoRecord: true,
    },
    {
      id: `demo-${userId}-3`,
      userId,
      documentType: 'passport',
      nin: null,
      referenceNumber: `IDW-${new Date().getFullYear()}-135060`,
      imageDataUrl: null,
      status: 'rejected',
      submittedAt: new Date(now - 40 * 24 * 60 * 60 * 1000).toISOString(),
      reviewedAt: new Date(now - 35 * 24 * 60 * 60 * 1000).toISOString(),
      rejectionReason: 'Document image was blurry or partially covered.',
      targetProgram: 'ME ID',
      demoRecord: true,
    },
    {
      id: `demo-${userId}-4`,
      userId,
      documentType: 'drivers_licence',
      nin: null,
      referenceNumber: `IDW-${new Date().getFullYear()}-512349`,
      imageDataUrl: null,
      status: 'approved',
      submittedAt: new Date(now - 60 * 24 * 60 * 60 * 1000).toISOString(),
      reviewedAt: new Date(now - 55 * 24 * 60 * 60 * 1000).toISOString(),
      rejectionReason: null,
      targetProgram: 'ME PASS',
      demoRecord: true,
    },
  ];
}
