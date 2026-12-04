export type UserRole =
  | 'admin'               // مدیر ارشد کلینیک
  | 'senior_veterinarian' // مدیر ارشد و پزشک ارشد
  | 'it_developer'        // کارشناس آی‌تی و توسعه‌دهنده سیستم
  | 'veterinarian'        // پزشک معالج
  | 'doctor'              // پزشک معالج
  | 'groomer'             // آرایشگر
  | 'receptionist'        // پذیرش
  | 'reception'           // پذیرش
  | 'cashier'             // صندوقدار
  | 'accountant'          // حسابدار
  | 'petshop_purchasing'  // مسئول خرید پت‌شاپ
  | 'petshop_sales'       // مسئول فروش پت‌شاپ
  | 'guardian'            // سرپرست حیوان خانگی
  | 'owner'               // سرپرست حیوان خانگی (سازگاری داده‌ای)
  | 'pet'                 // نقش خود پت (پرتال پت)
  | 'viewer'              // بیننده و ناظر پرونده‌ها
  | 'visitor'             // رهگذر / متقاضی دسترسی ورودی
  | 'third_party_partner'; // همکار بیرونی

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  avatar: string;
  phone: string;
  email?: string;
  specialty?: string;
  status: 'active' | 'on_duty' | 'off_duty';
}

export type SpeciesType = 'سگ' | 'گربه' | 'پرنده' | 'خرگوش و جوندگان' | 'سایر و اگزاتیک';
export type GenderType = 'نر' | 'ماده' | 'نر عقیم‌شده' | 'ماده عقیم‌شده';
export type ClinicPresenceStatus = 'not_present' | 'waiting' | 'in_exam' | 'in_boarding' | 'in_grooming' | 'completed';

export interface Pet {
  id: string;
  name: string;
  species: SpeciesType;
  breed: string;
  gender: GenderType;
  birthDate: string;
  ageText: string;
  weightKg: number;
  color: string;
  microchipNumber: string;
  photoUrl: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  allergies: string[];
  statusInClinic: ClinicPresenceStatus;
  checkInTime?: string;
  lastVisitDate: string;
  nextVaccineDate: string;
  nextParasiteDate: string;
  notes: string;
  bloodType?: string;
  isVaccinated: boolean;
  isDemo?: boolean;
  isVerified?: boolean;
}

export interface Owner {
  id: string;
  fullName: string;
  phone: string;
  nationalId: string;
  email: string;
  address: string;
  petIds: string[];
  registeredAt: string;
  totalSpent: number;
  isDemo?: boolean;
  isVerified?: boolean;
}

export type Guardian = Owner;

export interface PrescriptionItem {
  id: string;
  drugName: string;
  form: string; // قرص، شربت، آمپول، قطره
  dosage: string; // 250mg, 5ml
  frequency: string; // هر ۸ ساعت، روزی یک بار
  duration: string; // ۵ روز، ۷ روز
  instructions: string; // بعد از غذا با آب فراوان
}

export interface MedicalAttachment {
  id: string;
  title: string;
  type: 'xray' | 'sonography' | 'lab_report' | 'surgery_photo' | 'document';
  url: string;
  uploadedAt: string;
  uploadedBy: string;
  notes?: string;
}

export interface VisitRecord {
  id: string;
  petId: string;
  petName: string;
  ownerId: string;
  ownerName: string;
  vetId: string;
  vetName: string;
  date: string;
  time: string;
  chiefComplaint: string; // شرح حال / علت مراجعه
  vitalSigns: {
    temperature: number; // دمای بدن C
    heartRate: number; // ضربان قلب
    respiratoryRate: number; // تنفس
    weightKg: number;
    mucousMembranes?: string; // مخاطات صورتی/رنگ‌پریده
  };
  clinicalFindings: string; // معاینه بالینی
  diagnosis: string; // تشخیص قطعی / تفریقی
  prescription: PrescriptionItem[];
  procedures: string[]; // اقدامات انجام شده (واکسن هاری، پانسمان، جراحی)
  serviceType: 'general_exam' | 'vaccination' | 'surgery' | 'radiology' | 'grooming' | 'lab_test' | 'dental';
  specializedType?: 'surgery' | 'radiology' | 'ultrasound' | 'none';
  documentationStatus: 'none' | 'pending_docs' | 'uploaded' | 'waived_by_admin';
  documentReminderActive: boolean;
  attachments: MedicalAttachment[];
  cost: number;
  isPaid: boolean;
}

export interface ClinicQueueDefinition {
  id: string;
  code: 'surgery' | 'grooming' | 'washing' | 'exam' | 'vaccination' | 'dental' | 'custom';
  title: string;
  description: string;
  requiresDeposit: boolean;
  defaultDepositAmountToman: number;
  avgDurationMinutes: number;
  maxConcurrentCapacity: number;
  assignedStaffRole: UserRole | string;
  assignedStaffName: string;
  color: string;
  isActive: boolean;
  autoSmsReminder: boolean;
}

export interface Appointment {
  id: string;
  appointmentType: 'future_appointment' | 'immediate_service_record';
  queueId?: string;
  queueCode?: string;
  petId: string;
  petName: string;
  petBreed: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  vetId: string;
  vetName: string;
  serviceType: string;
  date: string;
  timeSlot: string;
  status: 'scheduled' | 'checked_in' | 'in_service' | 'completed' | 'cancelled';
  requiresDeposit: boolean;
  depositAmount: number;
  depositStatus: 'none' | 'pending_payment' | 'paid' | 'refunded';
  depositPaymentLink?: string;
  depositPaidAt?: string;
  depositTransactionRef?: string;
  clientRequestedOnline?: boolean;
  operatorApprovalStatus?: 'approved_queued' | 'pending_approval' | 'rejected';
  reminder24hSent: boolean;
  notes: string;
  createdAt: string;
}

export interface RoutineTask {
  id: string;
  title: string;
  type: 'food' | 'medication' | 'vital_check' | 'hygiene' | 'walk';
  scheduledTime: string;
  isCompleted: boolean;
  completedAt?: string;
  completedBy?: string;
  photoProofUrl?: string;
  voiceMemoText?: string;
  instructions: string;
}

export interface BoardingRecord {
  id: string;
  petId: string;
  petName: string;
  petSpecies: SpeciesType;
  petBreed: string;
  ownerName: string;
  ownerPhone: string;
  cageNumber: string;
  admittedAt: string;
  dischargePlannedAt: string;
  condition: 'critical' | 'stable' | 'recovering' | 'ready_for_discharge';
  assignedStaffId: string;
  assignedStaffName: string;
  dietPlan: string;
  medicalCareNotes: string;
  routineTasks: RoutineTask[];
  dailyCost: number;
}

export interface StaffAttendance {
  id: string;
  staffId: string;
  staffName: string;
  role: UserRole;
  date: string;
  clockInTime: string;
  clockOutTime?: string;
  connectionMethod: 'wifi_auto' | 'gps_geofence' | 'manual';
  wifiSsid?: string;
  totalHours: number;
  overtimeHours: number;
  status: 'present' | 'late' | 'on_leave' | 'absent';
  leaveType?: 'hourly' | 'daily' | 'sick';
  monthlyLeaveBalanceHours: number;
}

export interface InvoiceItem {
  id: string;
  title: string;
  category: 'visit' | 'surgery' | 'vaccine' | 'radiology' | 'grooming' | 'medication' | 'boarding' | 'petshop';
  unitPrice: number;
  quantity: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  petId: string;
  petName: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  date: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  depositDeductionAmount?: number; // کسر مبلغ بیعانه / پیش‌پرداخت جراحی و رزرو
  depositAppointmentId?: string;
  tax: number;
  finalTotal: number;
  paymentStatus: 'paid' | 'pending' | 'partially_paid';
  paymentMethod: 'pos' | 'cash' | 'card_transfer';
  cashierName: string;
  notes?: string;
}

export interface PrintTemplate {
  id: string;
  code:
    | 'pet_passport'
    | 'travel_certificate'
    | 'surgery_consent'
    | 'anesthesia_waiver'
    | 'discharge_summary'
    | 'official_invoice'
    | 'pos_receipt'
    | 'vaccination_certificate'
    | (string & {});
  title: string;
  description: string;
  contentHtml: string;
  variables: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'vaccine' | 'surgery' | 'document_pending' | 'manager_task' | 'inpatient_alert' | 'system';
  targetRole: UserRole | 'all';
  createdAt: string;
  isRead: boolean;
  requiresAction: boolean;
  actionStatus?: 'pending' | 'done_by_me' | 'done_by_other';
  actionTakenBy?: string;
  relatedEntityId?: string;
}

export interface VoiceConfirmationState {
  id: string;
  promptText: string;
  actionType: 'record_vaccine' | 'record_visit' | 'create_appointment' | 'order_service' | 'admit_boarding';
  targetPet: {
    id: string;
    name: string;
    breed: string;
    ownerName: string;
  };
  details: {
    serviceName: string;
    medicationName?: string;
    dosage?: string;
    vetName?: string;
    cost?: number;
  };
  options: {
    key: string;
    label: string;
    value: string;
  }[];
}

export interface VisitorCameraSnapshot {
  id: string;
  capturedAt: string;
  imageUrl: string;
  aiDescription: string;
  detectedEntities: {
    personDescription: string;
    petSpecies?: string;
    petBreed?: string;
    petColor?: string;
  };
  matchedPetId?: string;
  matchedPetName?: string;
  matchedOwnerName?: string;
  temporaryBadgeId?: string;
  status: 'identified' | 'unidentified' | 'registered';
}

export interface CloudSyncQueueItem {
  id: string;
  recordType: 'visit' | 'pet' | 'invoice' | 'attachment' | 'prescription';
  recordId: string;
  action: 'create' | 'update';
  createdAt: string;
  status: 'pending' | 'synced' | 'failed';
  retryCount: number;
}

// ==========================================
// PET SHOP & SMART COMMERCE EXTENSIONS
// ==========================================

export type PetProductCategory =
  | 'dry_food'       // غذای خشک
  | 'wet_food'       // کنسرو و پوچ
  | 'treats'         // تشویقی و اسنک
  | 'supplements'    // مکمل و مولتی‌ویتامین
  | 'hygiene_care'   // بهداشتی، شامپو و خاک
  | 'accessories'    // قلاده، باکس، اسباب‌بازی
  | 'clinical_diet'; // غذاهای درمانی و رژیمی

export interface MarketPriceData {
  digikalaPrice: number;
  digikalaInStock: boolean;
  torobMinPrice: number;
  torobAvgPrice: number;
  snappfoodPrice: number;
  snappfoodStore: string;
  lastUpdated: string;
}

export interface PetShopProduct {
  id: string;
  barcode: string;
  title: string;
  brand: string;
  category: PetProductCategory;
  targetSpecies: SpeciesType;
  packageWeightGram: number;
  purchasePrice: number;     // قیمت خرید فاکتور
  sellingPrice: number;      // قیمت فروش در کلینیک
  priceToman?: number;       // نام معادل برای دسترسی مستقیم در ماژول‌های فروش
  stockQuantity: number;
  stock?: number;            // نام معادل موجودی
  minStockAlert: number;
  imageUrl: string;
  rating?: number;
  expiryDate?: string;
  batchNumber?: string;
  marketPrices?: MarketPriceData;
  dosageInstructions?: {
    dailyGramsPerWeightKg: { weightRange: string; grams: number }[];
    safetyNotes: string;
    isOverdoseRisk: boolean;
    overdoseGuideline?: string;
  };
  isDemo?: boolean;
  isVerified?: boolean;
}

export interface VideoScannedItem {
  id: string;
  frameIndex: number;
  frameImageUrl: string;
  detectedBarcode: string;
  productName: string;
  brand: string;
  category: PetProductCategory;
  species: SpeciesType;
  confidenceScore: number;
  estimatedPurchasePrice: number;
  marketComparison: MarketPriceData;
  suggestedSellingPrice: number;
  quantity: number;
  isVerified: boolean;
}

export interface SweepVideoAnalysisSession {
  id: string;
  videoFileName: string;
  totalFramesAnalyzed: number;
  detectedItems: VideoScannedItem[];
  scannedAt: string;
  status: 'processing' | 'ready_for_review' | 'confirmed' | 'imported_to_inventory';
}

export interface PetShopCartItem {
  product: PetShopProduct;
  quantity: number;
  discountPercent: number;
  itemTotal: number;
}

export interface LoyaltyMember {
  id: string;
  ownerId: string;
  ownerName: string;
  petName: string;
  phone: string;
  tier: 'bronze' | 'silver' | 'gold' | 'vip';
  points: number;
  totalPurchasesCount: number;
  totalSpentRial: number;
  discountPerkPercent: number;
  lastSpinDate?: string;
}

export interface SpinWheelReward {
  id: string;
  title: string;
  rewardType: 'discount_code' | 'free_treat' | 'vaccine_coupon' | 'bonus_points' | 'none';
  value: string;
  probability: number;
  color: string;
}

export interface CryptoRates {
  usdtToman: number;
  tonToman: number;
  trxToman: number;
  updatedAt: string;
  sourceMarkets: string[];
}

export type MessengerPlatform = 'whatsapp' | 'telegram' | 'bale' | 'sms';

export interface OmnichannelMessagePayload {
  recipientName: string;
  recipientPhone: string;
  platform: MessengerPlatform;
  type: 'invoice' | 'medical_report' | 'nutrition_guide' | 'supplement_safety' | 'personalized_offer';
  title: string;
  formattedBodyText: string;
  mediaUrl?: string;
  sentAt?: string;
  status: 'draft' | 'approved_and_sent' | 'rejected';
}

export interface AIAgentMarketingDraft {
  id: string;
  petId: string;
  petName: string;
  species: SpeciesType;
  ownerName: string;
  ownerPhone: string;
  recommendedProducts: PetShopProduct[];
  reasoning: string;
  generatedMessage: string;
  tone: 'caring' | 'scientific' | 'friendly' | 'festival';
  status: 'pending_operator' | 'approved' | 'edited_and_approved' | 'dismissed';
  operatorFeedbackNotes?: string;
  createdDate: string;
}

export interface AIAgentLearningRule {
  id: string;
  ruleTitle: string;
  description: string;
  weight: number; // اهمیت قانون
  learnedFromAction: string;
  appliedCount: number;
  createdAt: string;
}

// ==========================================
// IT DEVELOPER & COMPACT IDE SUITE TYPES
// ==========================================

export interface DevIdeFile {
  id: string;
  path: string;
  name: string;
  language: 'typescript' | 'javascript' | 'json' | 'sql';
  content: string;
  isReadOnly?: boolean;
}

export interface DevScriptExecutionLog {
  id: string;
  timestamp: string;
  type: 'info' | 'warn' | 'error' | 'success';
  source: string;
  message: string;
}

export interface AICodingPromptHistory {
  id: string;
  prompt: string;
  generatedCode: string;
  explanation: string;
  targetFile: string;
  applied: boolean;
  timestamp: string;
}

export interface ApiEndpointTestItem {
  id: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  description: string;
  headers: Record<string, string>;
  requestBody?: string;
  mockResponse: string;
  status: number;
}

// ==========================================
// LEGACY SQL SERVER DISCOVERY & EXTRACTION TYPES
// ==========================================

export interface LegacySqlServerInstance {
  id: string;
  instanceName: string;
  serverHost: string;
  port: number;
  engineVersion: string;
  authType: 'Windows_NT' | 'SQL_Auth';
  defaultDatabase: string;
  databases: string[];
  status: 'online' | 'standby' | 'auth_required';
  responseTimeMs: number;
  lastPing: string;
}

export interface LegacySqlTableColumn {
  name: string;
  dataType: string;
  isNullable: boolean;
  isPrimaryKey: boolean;
  sampleValue?: string;
}

export interface LegacySqlTableSchema {
  tableName: string;
  persianLabel: string;
  rowCount: number;
  description: string;
  targetEntity: 'pets' | 'owners' | 'visits' | 'invoices' | 'petshop_products' | 'unmapped';
  columns: LegacySqlTableColumn[];
}

export interface LegacySqlDatabaseSchema {
  databaseName: string;
  instanceId: string;
  collation: string;
  sizeMb: number;
  tables: LegacySqlTableSchema[];
}

export interface LegacySqlExtractionResult {
  id: string;
  extractedAt: string;
  sourceInstance: string;
  sourceDatabase: string;
  extractedTables: {
    tableName: string;
    targetEntity: string;
    rowCount: number;
    records: any[];
  }[];
  generatedJson: string;
  operatorApprovalStatus: 'pending_review' | 'approved_for_migration' | 'rejected';
  operatorNotes?: string;
}

export interface DatabaseCollectionStats {
  petsCount: number;
  ownersCount: number;
  visitsCount: number;
  appointmentsCount: number;
  boardingCount: number;
  invoicesCount: number;
  productsCount: number;
  attendanceCount: number;
  snapshotsCount: number;
  notificationsCount: number;
  queuesCount: number;
}

// ==========================================
// CLINIC PROFILE & IT SETTINGS
// ==========================================

export interface ClinicDoctorBio {
  id: string;
  name: string;
  title: string; // مثال: متخصص جراحی و بافت نرم، شماره نظام دامپزشکی: ۸۴۹۲
  medicalCode: string;
  specialties: string[];
  photoUrl: string;
  bioText: string;
  isActive: boolean;
}

export interface ClinicStaffBio {
  id: string;
  name: string;
  roleTitle: string; // آرایشگر ارشد، سرپرست پانسیون، دستیار اتاق عمل
  photoUrl: string;
  shortBio: string;
  workingDays: string;
}

export interface ClinicPhoneNumber {
  number: string;
  type: string;
}

export interface ClinicRecord {
  id: string;
  clinic_name: string;
  manager: string;
  phone_numbers: ClinicPhoneNumber[];
  address: string;
  area: string;
  services: string[];
  online_presence: {
    instagram?: string;
    website?: string;
  };
  pet_shop: boolean;
  is_active: boolean;
  created_at?: string;
}

export type TimeWindow = { open: string; close: string }; // "HH:MM" — اگر close < open یعنی شبانه و تا بامداد روز بعد
export type DaySchedule = { enabled: boolean; windows: TimeWindow[] };
export type DayKey = 'saturday' | 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';
export type SectionHours = {
  enabled: boolean;
  days: Record<DayKey, DaySchedule>;
};
export type WorkingHoursConfig = {
  enabled: boolean; // کلید اصلی کل بخش
  timezone: 'Asia/Tehran';
  sections: {
    medical: SectionHours;
    petshop: SectionHours;
  };
};

export const DEFAULT_WORKING_HOURS_CONFIG: WorkingHoursConfig = {
  enabled: true,
  timezone: 'Asia/Tehran',
  sections: {
    medical: {
      enabled: true,
      days: {
        saturday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        sunday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        monday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        tuesday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        wednesday: { enabled: true, windows: [{ open: '09:00', close: '02:00' }] },
        thursday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        friday: { enabled: true, windows: [{ open: '10:00', close: '14:00' }, { open: '17:00', close: '02:00' }] },
      },
    },
    petshop: {
      enabled: true,
      days: {
        saturday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        sunday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        monday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        tuesday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        wednesday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        thursday: { enabled: true, windows: [{ open: '09:00', close: '21:30' }] },
        friday: { enabled: true, windows: [{ open: '17:00', close: '21:30' }] },
      },
    },
  },
};

export function summarizeWorkingHours(config?: WorkingHoursConfig | null): string {
  const cfg = config || DEFAULT_WORKING_HOURS_CONFIG;
  if (!cfg.enabled) {
    return 'تعطیل';
  }
  const med = cfg.sections?.medical;
  const ps = cfg.sections?.petshop;

  const medParts: string[] = [];
  if (med?.enabled) {
    medParts.push('درمانی: شنبه تا چهارشنبه ۰۹:۰۰ الی ۰۲:۰۰ بامداد');
    medParts.push('پنج‌شنبه ۰۹:۰۰ الی ۲۱:۳۰');
    medParts.push('جمعه ۱۰:۰۰ الی ۱۴:۰۰ و ۱۷:۰۰ الی ۰۲:۰۰');
  } else {
    medParts.push('درمانی: غیرفعال');
  }

  const psParts: string[] = [];
  if (ps?.enabled) {
    psParts.push('پت‌شاپ: شنبه تا پنج‌شنبه ۰۹:۰۰ الی ۲۱:۳۰');
    psParts.push('جمعه ۱۷:۰۰ الی ۲۱:۳۰');
  } else {
    psParts.push('پت‌شاپ: غیرفعال');
  }

  return `${medParts.join('، ')} | ${psParts.join('، ')}`;
}

export interface ClinicProfileConfig {
  clinicName: string;
  tagline: string;
  phoneNumbers: string[];
  emergencyPhone: string;
  address: string;
  postalCode: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  workingHoursConfig?: WorkingHoursConfig;
  workingHours: {
    weekdays: string;
    thursdays: string;
    fridays: string;
  };
  aboutUsText: string;
  logoUrl?: string;
  bannerPhotoUrl?: string;
  doctors: ClinicDoctorBio[];
  staff: ClinicStaffBio[];
  lastUpdatedBy: string;
  lastUpdatedAt: string;
  licenseNumber?: string;
  autoExportParsianPreInvoice?: boolean;
  googleMapsUrl?: string;
  googleMapsEmbedUrl?: string;
  neshanUrl?: string;
  baladUrl?: string;
  wazeUrl?: string;
  dualBiometricOcrAuth?: DualBiometricOcrPolicy;
}

// ==========================================
// STAFF TIPPING / EIDI LEDGER
// ==========================================

export interface StaffTipLedgerEntry {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  petName: string;
  ownerName: string;
  targetStaffId: string;
  targetStaffName: string;
  targetStaffRole: string; // آرایشگر، کمک جراح، شستشو، نظافت، پذیرش
  tipAmountToman: number;
  tipType: 'tip' | 'eidi' | 'bonus';
  customerNote?: string;
  paymentStatus: 'paid_with_invoice' | 'settled_to_staff';
  createdAt: string;
}

// ==========================================
// STAFF PURCHASE & CREDIT LIMITS
// ==========================================

export interface StaffPurchasePrivilege {
  staffId: string;
  staffName: string;
  role: UserRole;
  discountPercent: number; // درصد تخفیف پرسنلی (مثلاً ۲۰٪)
  isEnabled: boolean;
  allowCreditPurchase: boolean; // خرید نسیه پرسنلی
  creditLimitToman: number; // سقف مجاز اعتبار (مثلاً ۵ میلیون تومان)
  gracePeriodDays: number; // بازه زمان تنفس (مثلاً ۳۰ روز)
  currentDebtToman: number; // بدهی فعلی نسیه
  lastPurchaseDate?: string;
}

// ==========================================
// RBAC DYNAMIC ACCESS MATRIX
// ==========================================

export interface RolePermissionRule {
  role: UserRole;
  allowedTabs: string[];
  canAccessCashier: boolean;
  canAccessPetShop: boolean;
  canAccessMedicalRecords: boolean;
  canAccessSurgerySuite: boolean;
  canAccessGroomingSuite: boolean;
  canAccessReports: boolean;
  canAccessItDevSuite: boolean;
  canManageSettings?: boolean;
  customOverrides: {
    permissionKey: string;
    grantedBy: string;
    grantedAt: string;
    reason: string;
    isTemporary: boolean;
    expiresAt?: string;
  }[];
}

export interface AccessMatrixSecurityAlert {
  id: string;
  role: UserRole;
  targetUserName?: string;
  permissionGranted: string;
  grantedBy: string;
  timestamp: string;
  status: 'active_alert' | 'revoked' | 'silenced';
  managerNotes?: string;
}

export interface RoleAccessMatrix {
  rules: RolePermissionRule[];
  alerts: AccessMatrixSecurityAlert[];
}

export interface AccessAuditLog {
  id: string;
  timestamp: string;
  userName: string;
  role: UserRole;
  action: string;
  details: string;
  status: 'allowed' | 'denied' | 'temporary_override';
}

export interface OwnerConsentPolicy {
  policyId: string;
  title: string;
  description: string;
  isRequiredForGrooming: boolean;
  isRequiredForPhotography: boolean;
  sampleConsentText: string;
}

export type SurgeryVitalsRecord = {
  time: string;
  heartRate: number;
  spo2: number;
  etco2: number;
  systolicBp: number;
  bodyTempC: number;
  isAlarm: boolean;
};

export type SurgeryVoiceCommandLog = SurgeryVoiceMemoLog;
export type SurgeryPhotoLog = SurgeryPhotoRecord;

// ==========================================
// TOKEN-TO-SCRIPT OPTIMIZER
// ==========================================

export interface TokenOptimizationRule {
  id: string;
  flowName: string; // نام فرآیند، مثلاً: "دسته‌بندی نژاد و رژیم غذایی"
  patternDescription: string;
  callsCountBeforeHardening: number;
  savedTokensEstimate: number;
  hardenedScriptCode: string;
  status: 'draft_proposal' | 'approved_by_it' | 'active_runtime';
  approvedBy?: string;
  approvedAt?: string;
  executionLogs: {
    timestamp: string;
    inputSample: string;
    result: string;
    durationMs: number;
  }[];
}

// ==========================================
// PET SHOP SUPPLIERS & MDI TABS
// ==========================================

export interface PetShopSupplier {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  address: string;
  channels: {
    platform: 'telegram' | 'whatsapp' | 'bale';
    channelHandleOrUrl: string;
    lastPriceUpdateDate: string;
    recentQuotesCount: number;
  }[];
  suppliedCategories: PetProductCategory[];
  totalPurchasedToman: number;
  currentBalanceToman: number; // بستانکاری تامین‌کننده
  paymentTerms: string; // نقدی، چک ۳۰ روزه، امانی
  notes: string;
}

export interface PetShopMdiTabItem {
  id: string;
  title: string;
  tabType: 'sales_customer' | 'purchase_order' | 'supplier_channel_finder' | 'stock_ledger' | 'marketing_broadcast';
  customerOrSupplierName?: string;
  cartItems?: PetShopCartItem[];
  purchaseItems?: {
    productTitle: string;
    barcode: string;
    category: PetProductCategory;
    supplierId: string;
    quantity: number;
    unitCostToman: number;
  }[];
  selectedSupplierId?: string;
  activeChannelFilter?: 'all' | 'telegram' | 'whatsapp' | 'bale';
  isDirty: boolean;
}

// ==========================================
// GROOMING SUITE & STYLE GALLERY
// ==========================================

export interface GroomingStyleModel {
  id: string;
  title: string;
  species: SpeciesType;
  breed: string;
  styleCategory: 'teddy_cut' | 'lion_cut' | 'hygienic_trim' | 'summer_shave' | 'show_cut';
  imageUrl: string;
  description: string;
  difficultyLevel: 'آسان' | 'متوسط' | 'تخصصی';
  estimatedDurationMin: number;
  recommendedTools: string[];
}

export interface GroomingPortfolioItem {
  id: string;
  groomerId: string;
  groomerName: string;
  petId: string;
  petName: string;
  breed: string;
  ownerName: string;
  beforePhotoUrl: string;
  afterPhotoUrl: string;
  serviceTitle: string;
  completedDate: string;
  ownerConsentStatus: 'approved_by_owner' | 'pending_consent' | 'declined';
  managerPolicyStatus: 'approved' | 'pending_manager' | 'declined';
  showInPublicGallery: boolean;
}

export interface GroomingQueueStep {
  stepId: string;
  title: string;
  isDone: boolean;
  notes?: string;
}

// ==========================================
// SURGERY & OR SUITE (VOICE & EMERGENCY)
// ==========================================

export interface SurgeryPhotoRecord {
  id: string;
  caption: string;
  photoUrl: string;
  stage: 'pre_op' | 'induction' | 'incision' | 'organ_view' | 'suturing' | 'post_op';
  timestamp: string;
}

export interface SurgeryVoiceMemoLog {
  id: string;
  speakerRole: 'surgeon' | 'assistant_surgeon' | 'anesthetist';
  rawCommandText: string;
  isStartedWithListenKeyword: boolean; // آیا با «گوش_کن» شروع شده؟
  isEndedWithFinishedKeyword: boolean; // آیا با «تمام» خاتمه یافته؟
  cleanTranscript: string;
  actionDetected?: string;
  timestamp: string;
}

export interface SurgeryOperationSession {
  id: string;
  appointmentId: string;
  petId: string;
  petName: string;
  petSpecies: SpeciesType;
  petBreed: string;
  weightKg: number;
  ownerName: string;
  surgeonId: string;
  surgeonName: string;
  assistantName: string;
  anesthetistName: string;
  surgeryType: string;
  scheduledDate: string;
  scheduledTime: string;
  status: 'morning_queued' | 'anesthesia_prep' | 'in_operation' | 'suturing' | 'recovery' | 'completed';
  preOpChecklist: {
    fastingConfirmed: boolean;
    bloodWorkVerified: boolean;
    consentSigned: boolean;
    depositPaid: boolean;
    anesthesiaProtocol: string;
  };
  vitalsMonitoring: {
    time: string;
    heartRate: number;
    spo2: number;
    etco2: number;
    systolicBp: number;
    bodyTempC: number;
    isAlarm: boolean;
  }[];
  photos: SurgeryPhotoRecord[];
  voiceLogs: SurgeryVoiceMemoLog[];
  emergencyForceMajeureActive: boolean;
  emergencyProtocolNotes?: string;
  finalSurgeonReport: string;
  startTime?: string;
  endTime?: string;
}

// ==========================================
// KNOWLEDGE BASE (پایگاه دانش تخصصی)
// ==========================================

export type KnowledgeCategory =
  | 'database_migration'
  | 'security_rbac'
  | 'pricing_services'
  | 'ui_ux_philosophy'
  | 'automation_scripts'
  | 'clinical_workflows';

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  category: KnowledgeCategory;
  summary: string;
  contentMarkdown: string;
  tags: string[];
  authorRole: UserRole;
  authorName: string;
  aiGeneratedOrEnhanced: boolean;
  consultationPersona?: string; // نقش ایجنت در مباحثه: معماری نرم‌افزار، امنیت، پایگاه داده و غیره
  isApprovedByIT: boolean;
  allowedRoles: UserRole[]; // دسترسی تعیین شده صرفاً توسط کارشناس آی‌تی
  updatedAt: string;
  relatedCodeSnippet?: string;
  keyDecisions: string[];
}

// ==========================================
// LEGACY PRICING & MIGRATION EXTRACTION
// ==========================================

export interface LegacyServicePriceItem {
  id: string;
  code: string;
  title: string;
  category: 'service' | 'petshop_product' | 'medication' | 'lab_test' | 'surgery';
  transactionCountInLegacy: number; // دفعات کاربرد در سیستم سابق (فرکانس)
  isActiveCurrent: boolean; // آیا در جریان و فعال است؟
  latestPrice: number; // آخرین قیمت ثبت شده
  averagePrice: number; // میانگین وزنی قیمت تراکنش‌ها
  selectedStrategy: 'latest' | 'average' | 'custom';
  chosenPrice: number; // قیمت نهایی انتخابی کارشناس آی‌تی
  legacyUnit: string;
  cleansedStatus: 'pending' | 'cleansed' | 'migrated';
  suggestedTariffDifferencePercent?: number;
  notes?: string;
}

// ==========================================
// IT EXPERT ACTIONABLE TODO / CHECKLIST
// ==========================================

export interface ITTaskTodoItem {
  id: string;
  title: string;
  category: 'migration' | 'database' | 'security' | 'pricing' | 'automation' | 'ui_ux';
  priority: 'high' | 'medium' | 'low';
  isCompleted: boolean;
  assignedTo: string;
  dueDate: string;
  description: string;
  actionRoute?: string;
  aiRecommendation?: string;
}

// ==========================================
// MULTI-PULSE INSPECTION ENGINES & SCRIPTING
// ==========================================

export interface PulseInspectionEngine {
  id: string;
  name: string;
  pulseInterval: 'minute' | 'hourly' | 'daily' | 'on_error';
  pulseIntervalDisplay: string;
  status: 'running' | 'paused' | 'triggered';
  lastRunTime: string;
  nextRunTime: string;
  scriptCode: string;
  description: string;
  targetArea: 'error_logs' | 'security_rbac' | 'db_integrity' | 'pricing_audit';
  generatedReportsCount: number;
}

export interface InspectionIncidentReport {
  id: string;
  engineId: string;
  engineName: string;
  timestamp: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  analysis: string;
  suggestedDebugPrompt: string;
  autoFixScriptSnippet?: string;
  resolved: boolean;
}

// ==========================================
// SNAPP PET TAXI DISPATCH
// ==========================================

export interface SnappPetTaxiRequest {
  id: string;
  petId: string;
  petName: string;
  ownerName: string;
  ownerPhone: string;
  pickupAddress: string;
  pickupCoordinates?: { lat: number; lng: number };
  destinationAddress: string; // کلینیک مهرگان
  destinationCoordinates?: { lat: number; lng: number };
  googleMapsUrl?: string;
  neshanUrl?: string;
  baladUrl?: string;
  wazeUrl?: string;
  isForAnotherPerson: boolean; // درخواست برای دیگری
  passengerMobileGivenToSnapp: string;
  hasPetCarrierBox: boolean; // با باکس / بدون باکس
  accompanyingHuman: boolean; // با مسافر / بدون مسافر (صرفاً جابجایی حیوان)
  driverSpecialInstructionText: string; // توضیحات ویژه راننده اسنپ
  snappRideType: 'snapp_eco' | 'snapp_plus' | 'snapp_box';
  estimatedCostToman: number;
  tripStatus: 'draft' | 'dispatching' | 'driver_assigned' | 'arrived_pickup' | 'on_the_way_to_clinic' | 'arrived_clinic' | 'cancelled';
  driverName?: string;
  driverVehiclePlate?: string;
  driverPhone?: string;
  driverEtaMinutes?: number;
  createdAt: string;
}

export type DeploymentMode = 'lan_windows' | 'vps_ubuntu' | 'cloud_hosted';

export interface DeploymentConfig {
  mode: DeploymentMode;
  serverIp: string;
  domain: string;
  port: number;
  databaseType: 'embedded_json' | 'postgresql' | 'sqlite';
  postgresUri: string;
  lanSubnet: string;
  autoSyncIntervalMinutes: number;
  useSsl: boolean;
  activeInterface: string;
  status: 'online' | 'reconnecting' | 'error';
  lastReloadedAt: string;
  connectedClientsCount: number;
}

// ==========================================
// TELEPHONY & MODEM IVR VOICE SECRETARY TYPES
// ==========================================

export type TelephonyQueueType =
  | 'surgery_appointment' // صف نوبت‌های جراحی و معاینه
  | 'petshop_order'       // صف سفارشات صوتی پت‌شاپ MDI
  | 'address_inquiry'     // استعلام آدرس و لوکیشن
  | 'emergency'           // تماس‌های اورژانسی
  | 'general';            // پیام‌های عمومی صوتی

export type TelephonyCallStatus =
  | 'pending_review'           // در انتظار بررسی انتهای روز
  | 'reviewed'                 // بررسی شده
  | 'converted_to_appointment' // تبدیل به نوبت شد
  | 'converted_to_order'       // تبدیل به سفارش پت‌شاپ شد
  | 'called_back'              // تماس مجدد گرفته شد
  | 'archived';                // بایگانی

export interface StructuredOrderItem {
  name: string;
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
  notes?: string;
}

export interface StructuredOrderData {
  items: StructuredOrderItem[];
  shippingAddress?: string;
  recipientName?: string;
  recipientPhone?: string;
  estimatedTotal?: number;
  deliveryMethod?: 'courier_snapp' | 'in_person' | 'unspecified';
}

export interface TelephonyCallRecord {
  id: string;
  callerId: string; // شماره تماس‌گیرنده
  callerName?: string;
  dateTime: string; // زمان تماس (شمسی یا ساعت)
  durationSeconds: number;
  queueType: TelephonyQueueType;
  status: TelephonyCallStatus;
  keySelected: '1' | '2' | '3' | '4' | '0' | 'none'; // کلید فشرده شده
  audioRecordingUrl?: string; // لینک یا فرمت دیتای صوت ضبط شده
  hasAudio: boolean;
  audioDurationSec?: number;
  extractedTranscript?: string; // متن پیاده شده صوت
  staffNotes?: string;
  smsFollowupSent: boolean;
  smsDeliveryStatus?: 'delivered' | 'failed' | 'pending';
  baleLinkIncluded: boolean;
  convertedEntityId?: string; // آیدی نوبت یا فاکتوری که ساخته شده
  structuredOrderData?: StructuredOrderData;
}

export interface DialUpModemDevice {
  id: string;
  port: string; // e.g. COM3 or /dev/ttyUSB0
  modelName: string; // e.g. Conexant V.92 Voice/Fax SoftModem
  chipset: string;
  baudRate: number;
  supportsVoice: boolean; // AT+FCLASS=8
  supportsCallerId: boolean; // AT+VCID=1
  status: 'idle' | 'ringing' | 'in_call' | 'recording' | 'disconnected' | 'error';
  signalLevelDbm?: number;
  lastPing: string;
}

export interface TelephonyIvrConfig {
  id: string;
  enabled: boolean;
  selectedModemPort: string;
  ringsBeforeAnswer: number;
  greetingMessageText: string;
  addressMessageText: string;
  maxRecordingDurationSec: number;
  autoSendSmsForAddress: boolean;
  autoSendSmsWithBaleLink: boolean;
  emergencyForwardPhone: string;
  recordingBeepFrequencyHz: number;
  operatingMode: 'always' | 'outside_working_hours' | 'manual';
  storageTarget: 'local' | 'vps' | 'both';
  localRecordingPath: string; // e.g. "D:\\MehreganCalls" or "C:\\MehreganTelephony\\recordings"
  vpsUploadEndpoint?: string;
}

// ==========================================
// TASKS & TICKETING FOR STAFF DELEGATION
// ==========================================
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'open' | 'in_progress' | 'completed';
export type TaskDepartment = 'clinical' | 'surgery' | 'reception' | 'cashier' | 'grooming' | 'it_support' | 'petshop' | 'general';

export interface ClinicTaskUpdate {
  status: TaskStatus;
  at: string;
  by: string;
  byName: string;
  note?: string;
}

export interface ClinicTask {
  id: string;
  title: string;
  details?: string;
  department?: TaskDepartment;
  assigneeUsername: string;
  assigneeName: string;
  assigneeRole?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  updates: ClinicTaskUpdate[];
}

// ==========================================
// INTERNAL MESSAGING & LIVE ROOMS
// ==========================================
export type ChatMessageType = 'text' | 'voice' | 'system' | 'summon';

export interface ChatMessage {
  id: string;
  roomId: string;
  senderUsername: string;
  senderName: string;
  senderRole: string;
  type: ChatMessageType;
  content: string;
  audioData?: string; // Data URL for voice memo
  audioDurationSec?: number;
  createdAt: string;
  isUrgent?: boolean;
  summonDetails?: {
    forced: boolean;
    reason: string;
    targetUsernames?: string[];
  };
}

export interface LiveCallSession {
  isActive: boolean;
  topic: string;
  startedBy: string;
  startedByName: string;
  startedAt: string;
  forced: boolean;
  forcedReason?: string;
  attendees: Array<{
    username: string;
    name: string;
    role: string;
    joinedAt: string;
    isMuted: boolean;
    isSpeaking?: boolean;
  }>;
}

export interface ChatRoom {
  id: string;
  name: string;
  description: string;
  isDirect: boolean;
  members: string[]; // usernames
  createdBy: string;
  createdAt: string;
  iconType?: 'reception' | 'surgery' | 'emergency' | 'management' | 'petshop' | 'general';
  activeCall?: LiveCallSession;
  lastMessage?: {
    text: string;
    senderName: string;
    createdAt: string;
    type: ChatMessageType;
  };
  unreadCount?: number;
}

// ==========================================
// DUAL-LAYER BIOMETRIC + OCR AUTHENTICATION (N5)
// ==========================================
export type OcrDocumentType =
  | 'PET_PASSPORT_MICROCHIP'
  | 'GUARDIAN_NATIONAL_ID'
  | 'CLINIC_CARD_OR_RECORD_NO'
  | 'UNKNOWN';

export type ReconciliationVerdict =
  | 'VERIFIED_DUAL_MATCH'
  | 'ENROLL_SUGGESTED'
  | 'MANUAL_REVIEW_REQUIRED'
  | 'CONFLICT_BLOCKED';

export interface DualBiometricOcrPolicy {
  biometricLoginEnabled: boolean;
  enabledInReceptionCheckIn: boolean;
  enabledInGuardianPortal: boolean;
  requireDualMatchForGuardianTransfer: boolean;
  petBiometricMinSimilarity: number;
  petBiometricReviewFloor: number;
  ocrMinConfidence: number;
  elevatedVerificationTtlMinutes: number;
  allowedOcrDocumentTypes: Array<Exclude<OcrDocumentType, 'UNKNOWN'>>;
  maxImagePayloadKilobytes: number;
}

export const DEFAULT_DUAL_BIOMETRIC_OCR_POLICY: DualBiometricOcrPolicy = {
  biometricLoginEnabled: false,
  enabledInReceptionCheckIn: true,
  enabledInGuardianPortal: true,
  requireDualMatchForGuardianTransfer: false,
  petBiometricMinSimilarity: 0.85,
  petBiometricReviewFloor: 0.72,
  ocrMinConfidence: 0.88,
  elevatedVerificationTtlMinutes: 15,
  allowedOcrDocumentTypes: [
    'PET_PASSPORT_MICROCHIP',
    'GUARDIAN_NATIONAL_ID',
    'CLINIC_CARD_OR_RECORD_NO',
  ],
  maxImagePayloadKilobytes: 120,
};

export interface UserBiometricProfileStatus {
  biometricLoginEnabled: boolean;
  enrolled: boolean;
  template: {
    id: string;
    faceSummaryFa: string;
    sampleCount: number;
    enrolledAt: string;
    updatedAt: string;
  } | null;
  webauthnCredentials: GuardianWebAuthnCredentialSummary[];
}

export interface ExtractedDocumentIdentity {
  documentType: OcrDocumentType;
  microchipCode?: string;
  microchipValidIso15?: boolean;
  clinicRecordNumber?: string;
  petName?: string;
  speciesHint?: string;
  guardianFullName?: string;
  guardianPhone?: string;
  nationalIdMasked?: string;
  nationalIdChecksumValid?: boolean;
  ocrConfidence: number;
  extractionSource: 'gemini-2.5-flash' | 'gemini-3.8-flash' | 'structured_payload';
}

export interface PetBiometricTemplateSummary {
  id: string;
  petId: string;
  species: string;
  mode: 'canine_rhinarium' | 'feline_periocular_muzzle';
  anatomicalSummary: string;
  enrolledBy: string;
  enrolledAt: string;
}

export interface GuardianWebAuthnCredentialSummary {
  credentialId: string;
  deviceLabel: string;
  guardianUsername: string;
  createdAt: string;
  lastUsedAt?: string;
}

export interface DualVerifyCandidateSummary {
  petId: string;
  petName: string;
  species: string;
  breed: string;
  ownerName: string;
  ownerPhone: string;
  microchipNumber: string;
  biometricSimilarity?: number;
  matchedBy: Array<'biometric_pet' | 'webauthn_guardian' | 'ocr_microchip' | 'ocr_record_no' | 'ocr_national_id' | 'ocr_guardian_phone_name'>;
}

export interface DualVerifyReconcileResult {
  success: boolean;
  verdict: ReconciliationVerdict;
  verdictTitleFa: string;
  verdictExplanationFa: string;
  matchedPet?: DualVerifyCandidateSummary;
  biometricCandidates: DualVerifyCandidateSummary[];
  ocrCandidates: DualVerifyCandidateSummary[];
  extractedOcr: ExtractedDocumentIdentity;
  biometricScore: number | null;
  biometricModeUsed: 'canine_rhinarium' | 'feline_periocular_muzzle' | 'webauthn_passkey' | 'unregistered_pet';
  elevatedVerificationToken?: string;
  elevatedExpiresAt?: string;
  canEnrollCurrentFrame: boolean;
  auditId: string;
}

// ==========================================
// PET SHOP STOREFRONT, ORDER TIMELINE & PET CARE GUIDES
// ==========================================

export type ShopCategory =
  | 'food'
  | 'treats'
  | 'toys'
  | 'beds'
  | 'collars'
  | 'leashes'
  | 'bowls'
  | 'grooming'
  | 'health'
  | 'clothing'
  | 'carriers'
  | 'aquarium'
  | 'cages'
  | 'other';

export type ShopSpecies = 'Dog' | 'Cat' | 'Bird' | 'Fish' | 'Other' | 'All';
export type ShopStateCode = 'NSW' | 'VIC' | 'QLD' | 'SA' | 'WA' | 'All';

export interface ShopProduct {
  id: string;
  name: string;
  description: string;
  category: ShopCategory;
  species: ShopSpecies[];
  brand: string;
  price: number;
  sale_price?: number | null;
  stock_quantity: number;
  sku?: string;
  weight_kg?: number | null;
  dimensions?: string;
  images: string[];
  state?: ShopStateCode;
  city?: string;
  seller_email: string;
  seller_name?: string;
  is_active: boolean;
  is_featured: boolean;
  rating?: number | null;
  total_reviews: number;
  total_sold: number;
  created_at: string;
  updated_at?: string;
}

export interface ShopCartItem {
  id: string;
  user_email: string;
  product_id: string;
  quantity: number;
  created_at?: string;
}

export interface ShopReview {
  id: string;
  reviewer_email: string;
  reviewer_name: string;
  reviewee_email: string;
  product_id: string;
  transaction_id?: string;
  rating: number;
  title?: string;
  comment: string;
  images: string[];
  would_recommend: boolean;
  review_type: 'product';
  is_verified: boolean;
  seller_response?: string;
  seller_response_date?: string;
  created_at: string;
}

export interface ShopWishlistItem {
  id: string;
  user_email: string;
  item_type: 'product';
  product_id: string;
  created_at: string;
}

export type OrderFulfillmentStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type OrderPaymentStatus = 'pending' | 'paid' | 'cancelled' | 'refunded';
export type OrderPaymentMethod = 'online_stripe' | 'cash_on_delivery';
export type TransactionType = 'pet' | 'service' | 'product';

export interface OrderLineItemSnapshot {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface ShopOrderTransaction {
  id: string;
  transaction_type: TransactionType;
  pet_id?: string;
  booking_id?: string;
  items: OrderLineItemSnapshot[];
  buyer_name?: string;
  buyer_email: string;
  buyer_account?: string;
  seller_email: string;
  amount: number;
  payment_method: OrderPaymentMethod;
  payment_status: OrderPaymentStatus;
  order_status: OrderFulfillmentStatus;
  transaction_id?: string;
  transaction_date: string;
  delivery_address?: string;
  buyer_phone?: string;
  notes?: string;
}

export type GuideSpecies = 'Dog' | 'Cat' | 'Bird' | 'Fish' | 'Other' | 'All';
export type GuideCategory = 'care' | 'training' | 'health' | 'nutrition' | 'behavior' | 'grooming';
export type GuideDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface PetGuide {
  id: string;
  title: string;
  slug: string;
  species: GuideSpecies;
  category: GuideCategory;
  excerpt: string;
  content: string;
  featured_image: string;
  author_name: string;
  author_email?: string;
  reading_time_minutes: number;
  tags: string[];
  difficulty_level: GuideDifficulty;
  is_published: boolean;
  view_count: number;
  save_count: number;
  created_at: string;
  updated_at?: string;
}

export interface SavedGuide {
  id: string;
  user_email: string;
  guide_id: string;
  notes: string;
  created_at: string;
}

