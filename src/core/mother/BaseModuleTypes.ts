/**
 * BaseModuleTypes.ts — Mother (Domain-Agnostic) Cross-Project Type Definitions
 * Designed for 100% compatibility across Node.js 22 native strip-types, tsx, tsc, Vite, and external projects.
 */

export interface WorkingWindowConfig {
  open: string;
  close: string;
}

export interface DayScheduleConfig {
  enabled: boolean;
  windows: WorkingWindowConfig[];
}

export interface WorkingHoursSectionConfig {
  enabled: boolean;
  days: {
    saturday: DayScheduleConfig;
    sunday: DayScheduleConfig;
    monday: DayScheduleConfig;
    tuesday: DayScheduleConfig;
    wednesday: DayScheduleConfig;
    thursday: DayScheduleConfig;
    friday: DayScheduleConfig;
  };
}

export interface WorkingHoursMatrixConfig {
  enabled: boolean;
  timezone: string;
  sections: Record<string, WorkingHoursSectionConfig>;
}

export interface TenantBrandConfig {
  tenantId: string;
  brandNameFa: string;
  brandNameEn: string;
  domainUrl: string;
  addressFa: string;
  phone: string;
  emergencyPhone: string;
  descriptionFa: string;
  mapLinks: {
    googleMaps?: string;
    neshan?: string;
    balad?: string;
  };
  coordinates?: {
    lat: number;
    lng: number;
  };
  workingHours: WorkingHoursMatrixConfig;
}

// ==========================================
// 1. Auth, RBAC & Active Liveness Types
// ==========================================
export interface BaseAuthUserRecord {
  username: string;
  password: string;
  role: string;
  name: string;
  phone?: string;
  email?: string;
  mustChangePassword?: boolean;
}

export interface BaseUserInvitation {
  token: string;
  name: string;
  phone?: string;
  email?: string;
  role: string;
  createdAt: string;
  createdBy: string;
  usedAt?: string;
}

export interface BaseRolePolicyEntry {
  id: string;
  titleFa?: string;
  permissions: string[];
}

export type BaseLivenessTargetRole = 'staff' | 'guardian' | 'pet' | 'customer';

export interface BaseLivenessChallengeSpec {
  sessionId: string;
  targetRole: BaseLivenessTargetRole;
  challengeType: string;
  challengePromptFa: string;
  expectedActions: string[];
  expectedDurationSec: number;
  issuedAt: number;
  expiresAt: number;
}

export interface ICryptoProvider {
  hashScrypt(password: string, saltHex: string): string;
  hashPbkdf2(password: string, saltHex: string, iterations: number): string;
  randomHex(byteLength: number): string;
  randomUuid(): string;
  timingSafeEqualHex(hexA: string, hexB: string): boolean;
  hmacSha256Base64Url(secret: string, data: string): string;
  sha256Hex(data: string | Uint8Array): string;
}

// ==========================================
// 2. Ticketing & Delegation Types
// ==========================================
export type BaseTicketStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';
export type BaseTicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface BaseTicketUpdate {
  status: string;
  at: string;
  by: string;
  byName: string;
  note?: string;
}

export interface BaseTicketRecord {
  id: string;
  title: string;
  details: string;
  department: string;
  assigneeUsername: string;
  assigneeName: string;
  assigneeRole: string;
  priority: BaseTicketPriority;
  status: BaseTicketStatus;
  dueDate?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  updates: BaseTicketUpdate[];
}

export interface BaseCreateTicketInput {
  id?: string;
  title: string;
  details?: string;
  department?: string;
  assigneeUsername: string;
  priority?: BaseTicketPriority;
  dueDate?: string;
}

export interface BaseTicketNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  targetRole: string;
  createdAt: string;
  isRead: boolean;
  requiresAction: boolean;
  actionStatus: 'pending' | 'resolved';
  relatedEntityId: string;
}

// ==========================================
// 3. Accounting, Invoicing & Voucher Types
// ==========================================
export type BasePaymentMethod = 'cash' | 'pos' | 'card_to_card' | 'online' | 'credit' | 'mixed';
export type BasePaymentStatus = 'unpaid' | 'partial' | 'paid' | 'refunded';

export interface BaseInvoiceLineItem {
  id?: string;
  title?: string;
  name?: string;
  quantity?: number;
  unitPrice?: number;
  price?: number;
  category?: string;
}

export interface BaseInvoiceRecord {
  id: string;
  invoiceNumber?: string;
  date?: string;
  time?: string;
  ownerId?: string;
  ownerName?: string;
  ownerPhone?: string;
  petId?: string;
  petName?: string;
  petSpecies?: string;
  subtotal?: number;
  discount?: number;
  tax?: number;
  totalAmount?: number;
  finalTotal?: number;
  paidAmount?: number;
  paymentStatus?: BasePaymentStatus;
  status?: string;
  paymentMethod?: BasePaymentMethod;
  paidAt?: string;
  cashierName?: string;
  items?: BaseInvoiceLineItem[];
  notes?: string;
}

export interface BaseAccountingVoucherLine {
  row: number;
  accountCode: string;
  accountTitle: string;
  description: string;
  debit: number;
  credit: number;
}

export interface BaseAccountingVoucher {
  voucherId: string;
  invoiceId: string;
  issueDate: string;
  lines: BaseAccountingVoucherLine[];
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
}

// ==========================================
// 4. Messenger / Bot Integration Types
// ==========================================
export interface BaseMessengerMenuButton {
  text: string;
  callback_data: string;
}

export interface BaseMessengerServiceItem {
  id: string;
  name: string;
  price: string;
  duration: string;
}

export interface BaseMessengerServiceCategory {
  id: string;
  title: string;
  services: BaseMessengerServiceItem[];
}

export interface BaseIncomingMessengerWebhook {
  messengerUserId: number | string;
  username?: string;
  displayName?: string;
  messageText: string;
  subjectName?: string;
  subjectCategory?: string;
  contactName?: string;
  contactPhone?: string;
}

// ==========================================
// 5. SMS Engine Types
// ==========================================
export interface BaseSmsConfig {
  apiKey: string;
  senderNumber: string;
  adminMobile: string;
  defaultPatternCodes: Record<string, string | undefined>;
  isActive: boolean;
}

export interface BaseSmsDispatchResult {
  success: boolean;
  bulkId?: string | number;
  error?: string;
  simulated?: boolean;
}

export interface ISmsTransportAdapter {
  getBalance(config: BaseSmsConfig): Promise<{ success: boolean; credit?: number; currency?: string; error?: string }>;
  sendPattern(
    config: BaseSmsConfig,
    params: { patternCode: string; recipient: string; values: Record<string, string | number>; from?: string }
  ): Promise<BaseSmsDispatchResult>;
  sendDirect(
    config: BaseSmsConfig,
    params: { recipients: string[]; message: string; from?: string }
  ): Promise<BaseSmsDispatchResult>;
  fetchOutbox(
    config: BaseSmsConfig,
    page: number,
    perPage: number
  ): Promise<{ success: boolean; logs?: unknown[]; error?: string }>;
}

// ==========================================
// 6. Biometric + OCR Dual Verification Types
// ==========================================
export type BaseOcrDocType =
  | 'PET_PASSPORT_MICROCHIP'
  | 'GUARDIAN_NATIONAL_ID'
  | 'CLINIC_CARD_OR_RECORD_NO'
  | 'MEMBERSHIP_CARD'
  | 'UNKNOWN';

export type BaseReconcileVerdict =
  | 'VERIFIED_DUAL_MATCH'
  | 'ENROLL_SUGGESTED'
  | 'MANUAL_REVIEW_REQUIRED'
  | 'CONFLICT_BLOCKED';

export interface BaseReconcileCandidateSummary {
  petId: string;
  petName: string;
  ownerName?: string;
  matchedBy: string[];
  biometricSimilarity?: number;
}

export interface BaseDualVerifyThresholds {
  petBiometricMinSimilarity: number;
  petBiometricReviewFloor: number;
  ocrMinConfidence: number;
}

export interface BaseReconcileInput {
  biometricCandidates: BaseReconcileCandidateSummary[];
  ocrCandidates: BaseReconcileCandidateSummary[];
  bestBiometricScore: number | null;
  biometricModeUsed: string;
  ocrConfidence: number;
  documentType: BaseOcrDocType;
  hasEnrolledTemplateForOcrCandidate: boolean;
  hasCapturedPetFrame: boolean;
  expectedPetId?: string;
  nationalIdChecksumValid?: boolean;
  thresholds: BaseDualVerifyThresholds;
}

export interface BaseReconcileDecision {
  verdict: BaseReconcileVerdict;
  reasonFa: string;
  canProceedDirectly: boolean;
  canEnrollCurrentFrame: boolean;
  requiresSupervisorOverride: boolean;
  matchedPet?: BaseReconcileCandidateSummary;
}
