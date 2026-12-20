export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export type IDDocumentType = 'national_id' | 'voters_card' | 'drivers_licence' | 'passport';

export interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  password: string;
  phone: string;
  country: string;
  createdAt: string;
}

export interface IDApplication {
  id: string;
  userId: string;
  documentType: IDDocumentType;
  nin: string | null;
  referenceNumber: string;
  imageDataUrl: string | null;
  status: ApplicationStatus;
  submittedAt: string;
  reviewedAt: string | null;
  rejectionReason: string | null;
  targetProgram: 'ME PASS' | 'ME ID';
  /** True for seeded sample records so the UI can label them as simulated. */
  demoRecord?: boolean;
}
