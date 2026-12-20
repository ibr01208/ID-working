import type { ApplicationStatus, IDDocumentType } from '@/types';

export const DOCUMENT_TYPES: { value: IDDocumentType; label: string }[] = [
  { value: 'national_id', label: 'National ID Card (NIMC slip or card)' },
  { value: 'voters_card', label: "Permanent Voter's Card" },
  { value: 'drivers_licence', label: "Driver's Licence" },
  { value: 'passport', label: 'International Passport' },
];

export function documentTypeLabel(type: IDDocumentType): string {
  return DOCUMENT_TYPES.find((t) => t.value === type)?.label ?? type;
}

export const STATUS_ORDER: ApplicationStatus[] = ['approved', 'pending', 'rejected'];

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
