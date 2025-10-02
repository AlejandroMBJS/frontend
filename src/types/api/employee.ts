import { User, Address, EmergencyContact, Document, Benefit, PerformanceRecord, AttendanceRecord, LeaveRequest, Training } from './index';

// Employee Dashboard types
export interface EmployeeDashboardData {
  profile: EmployeeProfile;
  stats: EmployeeStats;
  recentActivities: Activity[];
  upcomingEvents: Event[];
  notifications: Notification[];
  quickActions: QuickAction[];
}

export interface EmployeeProfile {
  id: string;
  user: User;
  employeeId: string;
  department: string;
  position: string;
  manager: EmployeeBasicInfo;
  team: EmployeeBasicInfo[];
  hireDate: string;
  workLocation: string;
  workSchedule: WorkSchedule;
  contactInfo: ContactInfo;
  emergencyContact: EmergencyContact;
  avatar?: string;
  bio?: string;
  skills: Skill[];
  languages: Language[];
  certifications: Certification[];
}

export interface EmployeeBasicInfo {
  id: string;
  name: string;
  position: string;
  department: string;
  avatar?: string;
  email: string;
}

export interface WorkSchedule {
  type: 'fixed' | 'flexible' | 'remote' | 'hybrid';
  startTime: string;
  endTime: string;
  workDays: string[];
  timezone: string;
  breakDuration: number;
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: Address;
  socialMedia?: SocialMedia;
}

export interface SocialMedia {
  linkedin?: string;
  twitter?: string;
  github?: string;
}

export interface Skill {
  id: string;
  name: string;
  level: SkillLevel;
  category: string;
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
}

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface Language {
  code: string;
  name: string;
  proficiency: LanguageProficiency;
}

export type LanguageProficiency = 'basic' | 'conversational' | 'fluent' | 'native';

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  isActive: boolean;
}

export interface EmployeeStats {
  totalWorkDays: number;
  attendanceRate: number;
  overtimeHours: number;
  leaveBalance: LeaveBalance;
  performanceScore: number;
  completedTrainings: number;
  pendingTasks: number;
  teamSize: number;
}

export interface LeaveBalance {
  vacation: number;
  sick: number;
  personal: number;
  total: number;
}

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
  icon?: string;
  color?: string;
  metadata?: Record<string, any>;
}

export type ActivityType = 
  | 'attendance' 
  | 'leave' 
  | 'training' 
  | 'performance' 
  | 'payroll' 
  | 'document' 
  | 'benefit' 
  | 'profile' 
  | 'system';

export interface Event {
  id: string;
  title: string;
  description?: string;
  type: EventType;
  startDate: string;
  endDate?: string;
  location?: string;
  isAllDay: boolean;
  attendees?: EventAttendee[];
  status: EventStatus;
  priority: Priority;
}

export type EventType = 
  | 'meeting' 
  | 'training' 
  | 'review' 
  | 'holiday' 
  | 'deadline' 
  | 'birthday' 
  | 'anniversary' 
  | 'other';

export type EventStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export interface EventAttendee {
  id: string;
  name: string;
  email: string;
  status: AttendeeStatus;
}

export type AttendeeStatus = 'invited' | 'accepted' | 'declined' | 'tentative';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
}

export type NotificationType = 
  | 'info' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'reminder' 
  | 'approval' 
  | 'announcement';

export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  url: string;
  isEnabled: boolean;
  permissions?: string[];
}

// Employee Profile Management
export interface EmployeeProfileUpdate {
  personalInfo?: PersonalInfoUpdate;
  contactInfo?: ContactInfoUpdate;
  workInfo?: WorkInfoUpdate;
  skills?: SkillUpdate[];
  languages?: LanguageUpdate[];
  certifications?: CertificationUpdate[];
  bio?: string;
  avatar?: File;
}

export interface PersonalInfoUpdate {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: string;
  maritalStatus?: string;
  nationality?: string;
}

export interface ContactInfoUpdate {
  phone?: string;
  address?: Address;
  emergencyContact?: EmergencyContact;
  socialMedia?: SocialMedia;
}

export interface WorkInfoUpdate {
  workSchedule?: WorkSchedule;
  workLocation?: string;
  bio?: string;
}

export interface SkillUpdate {
  id?: string;
  name: string;
  level: SkillLevel;
  category: string;
  action: 'add' | 'update' | 'remove';
}

export interface LanguageUpdate {
  code: string;
  proficiency: LanguageProficiency;
  action: 'add' | 'update' | 'remove';
}

export interface CertificationUpdate {
  id?: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  action: 'add' | 'update' | 'remove';
}

// Employee Time Management
export interface TimeTrackingData {
  currentStatus: TimeStatus;
  todayHours: DailyHours;
  weekHours: WeeklyHours;
  monthHours: MonthlyHours;
  recentEntries: TimeEntry[];
  overtime: OvertimeData;
}

export interface TimeStatus {
  isClockedIn: boolean;
  lastClockIn?: string;
  lastClockOut?: string;
  currentBreak?: BreakInfo;
  todayTotal: number;
  expectedTotal: number;
}

export interface BreakInfo {
  startTime: string;
  duration: number;
  type: BreakType;
}

export type BreakType = 'lunch' | 'coffee' | 'personal' | 'other';

export interface DailyHours {
  date: string;
  regular: number;
  overtime: number;
  total: number;
  breaks: number;
  status: AttendanceStatus;
}

export interface WeeklyHours {
  weekStart: string;
  weekEnd: string;
  regular: number;
  overtime: number;
  total: number;
  days: DailyHours[];
}

export interface MonthlyHours {
  month: string;
  year: number;
  regular: number;
  overtime: number;
  total: number;
  weeks: WeeklyHours[];
}

export interface TimeEntry {
  id: string;
  date: string;
  clockIn?: string;
  clockOut?: string;
  breaks: BreakEntry[];
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  status: TimeEntryStatus;
  notes?: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface BreakEntry {
  id: string;
  startTime: string;
  endTime?: string;
  duration: number;
  type: BreakType;
  notes?: string;
}

export type TimeEntryStatus = 'pending' | 'approved' | 'rejected' | 'modified';

export interface OvertimeData {
  currentWeek: number;
  currentMonth: number;
  currentYear: number;
  pendingApproval: number;
  approved: number;
  limit: OvertimeLimit;
}

export interface OvertimeLimit {
  weekly: number;
  monthly: number;
  yearly: number;
}

// Employee Leave Management
export interface LeaveManagementData {
  balances: LeaveBalanceDetailed[];
  requests: LeaveRequestDetailed[];
  calendar: LeaveCalendarEvent[];
  policies: LeavePolicy[];
  teamCalendar: TeamLeaveEvent[];
}

export interface LeaveBalanceDetailed {
  type: LeaveType;
  name: string;
  total: number;
  used: number;
  remaining: number;
  pending: number;
  accrualRate: number;
  maxCarryover: number;
  expiryDate?: string;
}

export interface LeaveRequestDetailed extends LeaveRequest {
  employee: EmployeeBasicInfo;
  approver?: EmployeeBasicInfo;
  coveringEmployee?: EmployeeBasicInfo;
  workflowSteps: WorkflowStep[];
  attachments: Document[];
  impactAnalysis?: ImpactAnalysis;
}

export interface WorkflowStep {
  id: string;
  step: number;
  approver: EmployeeBasicInfo;
  status: WorkflowStepStatus;
  comments?: string;
  processedAt?: string;
}

export type WorkflowStepStatus = 'pending' | 'approved' | 'rejected' | 'skipped';

export interface ImpactAnalysis {
  affectedProjects: string[];
  affectedMeetings: string[];
  workloadDistribution: WorkloadDistribution[];
  recommendations: string[];
}

export interface WorkloadDistribution {
  employee: EmployeeBasicInfo;
  tasks: string[];
  estimatedHours: number;
}

export interface LeaveCalendarEvent {
  id: string;
  employee: EmployeeBasicInfo;
  type: LeaveType;
  startDate: string;
  endDate: string;
  status: LeaveStatus;
  isHalfDay: boolean;
}

export interface TeamLeaveEvent extends LeaveCalendarEvent {
  department: string;
  position: string;
}

export interface LeavePolicy {
  type: LeaveType;
  name: string;
  description: string;
  accrualRate: number;
  maxBalance: number;
  carryoverLimit: number;
  minimumNotice: number;
  maxConsecutiveDays: number;
  requiresApproval: boolean;
  requiresDocumentation: boolean;
  isActive: boolean;
}

// Employee Performance
export interface PerformanceData {
  currentReview?: PerformanceReview;
  reviewHistory: PerformanceReview[];
  goals: Goal[];
  feedback: FeedbackItem[];
  development: DevelopmentPlan;
  recognition: Recognition[];
  metrics: PerformanceMetrics;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  priority: Priority;
  status: GoalStatus;
  progress: number;
  targetDate: string;
  createdDate: string;
  metrics: GoalMetric[];
  milestones: Milestone[];
  comments: Comment[];
}

export type GoalCategory = 'performance' | 'development' | 'behavioral' | 'project' | 'skill';
export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled';

export interface GoalMetric {
  name: string;
  target: number;
  current: number;
  unit: string;
}

export interface Milestone {
  id: string;
  title: string;
  targetDate: string;
  completedDate?: string;
  status: MilestoneStatus;
}

export type MilestoneStatus = 'pending' | 'completed' | 'overdue';

export interface Comment {
  id: string;
  author: EmployeeBasicInfo;
  content: string;
  createdAt: string;
  isPrivate: boolean;
}

export interface FeedbackItem {
  id: string;
  type: FeedbackType;
  provider: EmployeeBasicInfo;
  recipient: EmployeeBasicInfo;
  content: string;
  rating?: number;
  category: string;
  isAnonymous: boolean;
  createdAt: string;
  status: FeedbackStatus;
}

export type FeedbackType = 'peer' | 'manager' | 'subordinate' | 'self' | 'customer';
export type FeedbackStatus = 'draft' | 'submitted' | 'acknowledged' | 'discussed';

export interface DevelopmentPlan {
  id: string;
  goals: DevelopmentGoal[];
  skills: SkillDevelopment[];
  trainings: TrainingPlan[];
  mentoring: MentoringPlan;
  timeline: string;
  budget: number;
  status: DevelopmentStatus;
}

export interface DevelopmentGoal {
  id: string;
  title: string;
  description: string;
  targetSkill: string;
  currentLevel: SkillLevel;
  targetLevel: SkillLevel;
  timeline: string;
  resources: string[];
  progress: number;
}

export interface SkillDevelopment {
  skill: string;
  currentLevel: SkillLevel;
  targetLevel: SkillLevel;
  priority: Priority;
  methods: DevelopmentMethod[];
  timeline: string;
  cost: number;
}

export type DevelopmentMethod = 'training' | 'mentoring' | 'project' | 'certification' | 'conference';

export interface TrainingPlan {
  training: Training;
  priority: Priority;
  scheduledDate?: string;
  cost: number;
  approvalStatus: ApprovalStatus;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'on_hold';

export interface MentoringPlan {
  mentor?: EmployeeBasicInfo;
  mentee?: EmployeeBasicInfo;
  goals: string[];
  schedule: string;
  duration: number;
  status: MentoringStatus;
}

export type MentoringStatus = 'active' | 'completed' | 'on_hold' | 'cancelled';
export type DevelopmentStatus = 'draft' | 'active' | 'completed' | 'on_hold';

export interface Recognition {
  id: string;
  type: RecognitionType;
  title: string;
  description: string;
  giver: EmployeeBasicInfo;
  recipient: EmployeeBasicInfo;
  category: string;
  points?: number;
  monetaryValue?: number;
  isPublic: boolean;
  createdAt: string;
  approvedBy?: EmployeeBasicInfo;
  approvedAt?: string;
}

export type RecognitionType = 'peer_nomination' | 'manager_recognition' | 'achievement' | 'milestone' | 'award';

export interface PerformanceMetrics {
  overallRating: number;
  goalCompletion: number;
  skillGrowth: number;
  feedbackScore: number;
  recognitionCount: number;
  developmentProgress: number;
  trends: MetricTrend[];
}

export interface MetricTrend {
  metric: string;
  data: TrendDataPoint[];
  trend: 'up' | 'down' | 'stable';
  change: number;
}

export interface TrendDataPoint {
  period: string;
  value: number;
}

// Employee Benefits
export interface EmployeeBenefitsData {
  enrolledBenefits: EnrolledBenefit[];
  availableBenefits: AvailableBenefit[];
  benefitsSummary: BenefitsSummary;
  openEnrollment?: OpenEnrollment;
  lifeEvents: LifeEvent[];
  benefitsHistory: BenefitsTransaction[];
}

export interface EnrolledBenefit {
  id: string;
  benefit: Benefit;
  enrollmentDate: string;
  effectiveDate: string;
  endDate?: string;
  status: BenefitEnrollmentStatus;
  employeeContribution: number;
  companyContribution: number;
  dependents: BenefitDependent[];
  documents: Document[];
}

export type BenefitEnrollmentStatus = 'active' | 'pending' | 'terminated' | 'suspended';

export interface BenefitDependent {
  id: string;
  name: string;
  relationship: string;
  dateOfBirth: string;
  isActive: boolean;
}

export interface AvailableBenefit {
  benefit: Benefit;
  eligibilityStatus: EligibilityStatus;
  enrollmentPeriod?: EnrollmentPeriod;
  estimatedCost: CostEstimate;
  planOptions: BenefitPlanOption[];
}

export interface EligibilityStatus {
  isEligible: boolean;
  reason?: string;
  eligibleDate?: string;
  waitingPeriod?: number;
}

export interface EnrollmentPeriod {
  startDate: string;
  endDate: string;
  type: EnrollmentType;
}

export type EnrollmentType = 'open_enrollment' | 'new_hire' | 'life_event' | 'special';

export interface CostEstimate {
  employeeMonthly: number;
  employeeAnnual: number;
  companyMonthly: number;
  companyAnnual: number;
  totalMonthly: number;
  totalAnnual: number;
}

export interface BenefitPlanOption {
  id: string;
  name: string;
  description: string;
  coverage: Coverage;
  cost: CostStructure;
  features: string[];
  limitations: string[];
}

export interface Coverage {
  type: CoverageType;
  amount: number;
  deductible?: number;
  coinsurance?: number;
  outOfPocketMax?: number;
}

export type CoverageType = 'individual' | 'family' | 'employee_spouse' | 'employee_children';

export interface CostStructure {
  employeePremium: number;
  companyPremium: number;
  totalPremium: number;
  payrollDeduction: number;
}

export interface BenefitsSummary {
  totalValue: number;
  employeeCost: number;
  companyCost: number;
  savingsAmount: number;
  taxSavings: number;
  benefitsByCategory: CategorySummary[];
}

export interface CategorySummary {
  category: BenefitType;
  count: number;
  value: number;
  cost: number;
}

export interface OpenEnrollment {
  id: string;
  year: number;
  startDate: string;
  endDate: string;
  status: OpenEnrollmentStatus;
  changes: BenefitChange[];
  deadlines: EnrollmentDeadline[];
  communications: Communication[];
}

export type OpenEnrollmentStatus = 'upcoming' | 'active' | 'closed' | 'extended';

export interface BenefitChange {
  benefit: string;
  changeType: ChangeType;
  description: string;
  effectiveDate: string;
  impact: string;
}

export type ChangeType = 'new' | 'modified' | 'discontinued' | 'cost_change';

export interface EnrollmentDeadline {
  benefit: string;
  deadline: string;
  description: string;
  isRequired: boolean;
}

export interface Communication {
  id: string;
  title: string;
  content: string;
  type: CommunicationType;
  targetAudience: string[];
  publishDate: string;
  priority: Priority;
}

export type CommunicationType = 'announcement' | 'reminder' | 'deadline' | 'change_notice';

export interface LifeEvent {
  id: string;
  type: LifeEventType;
  description: string;
  eventDate: string;
  reportedDate: string;
  status: LifeEventStatus;
  eligibleChanges: string[];
  deadline: string;
  documents: Document[];
}

export type LifeEventType = 
  | 'marriage' 
  | 'divorce' 
  | 'birth' 
  | 'adoption' 
  | 'death' 
  | 'job_change' 
  | 'address_change' 
  | 'other';

export type LifeEventStatus = 'reported' | 'processing' | 'approved' | 'completed';

export interface BenefitsTransaction {
  id: string;
  type: TransactionType;
  benefit: string;
  amount: number;
  date: string;
  description: string;
  status: TransactionStatus;
}

export type TransactionStatus = 'pending' | 'processed' | 'failed' | 'reversed';

// Employee Documents
export interface EmployeeDocumentsData {
  categories: DocumentCategory[];
  recentDocuments: Document[];
  pendingActions: DocumentAction[];
  templates: DocumentTemplate[];
  storage: StorageInfo;
}

export interface DocumentCategory {
  id: string;
  name: string;
  description: string;
  documents: Document[];
  isRequired: boolean;
  retentionPeriod?: number;
  accessLevel: AccessLevel;
}

export type AccessLevel = 'public' | 'internal' | 'confidential' | 'restricted';

export interface DocumentAction {
  id: string;
  document: Document;
  action: DocumentActionType;
  dueDate: string;
  priority: Priority;
  assignedTo: EmployeeBasicInfo;
  description: string;
}

export type DocumentActionType = 'review' | 'sign' | 'update' | 'submit' | 'approve';

export interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  fileUrl: string;
  version: string;
  isActive: boolean;
  requiredFields: TemplateField[];
}

export interface TemplateField {
  name: string;
  type: FieldType;
  required: boolean;
  description: string;
}

export interface StorageInfo {
  usedSpace: number;
  totalSpace: number;
  fileCount: number;
  quotaWarning?: string;
}

// Employee Payroll
export interface EmployeePayrollData {
  currentPeriod: PayrollPeriod;
  payHistory: PayrollRecord[];
  payStub?: PayStub;
  taxDocuments: TaxDocument[];
  deductions: DeductionInfo[];
  earnings: EarningInfo[];
  directDeposit: DirectDepositInfo;
  taxWithholdings: TaxWithholding[];
}

export interface PayrollRecord {
  id: string;
  period: PayrollPeriod;
  grossPay: number;
  netPay: number;
  totalDeductions: number;
  totalTaxes: number;
  hoursWorked: number;
  overtimeHours: number;
  status: PayrollRecordStatus;
  payDate: string;
  payStubUrl?: string;
}

export type PayrollRecordStatus = 'draft' | 'processed' | 'paid' | 'corrected';

export interface PayStub {
  id: string;
  period: PayrollPeriod;
  employee: EmployeeBasicInfo;
  earnings: PayStubEarning[];
  deductions: PayStubDeduction[];
  taxes: PayStubTax[];
  summary: PayStubSummary;
  yearToDate: YearToDateSummary;
  directDeposit: DirectDepositDetail[];
}

export interface PayStubEarning {
  description: string;
  hours?: number;
  rate?: number;
  currentAmount: number;
  yearToDateAmount: number;
}

export interface PayStubDeduction {
  description: string;
  currentAmount: number;
  yearToDateAmount: number;
  isPreTax: boolean;
}

export interface PayStubTax {
  description: string;
  currentAmount: number;
  yearToDateAmount: number;
  taxableWages: number;
}

export interface PayStubSummary {
  grossPay: number;
  totalDeductions: number;
  totalTaxes: number;
  netPay: number;
}

export interface YearToDateSummary {
  grossPay: number;
  totalDeductions: number;
  totalTaxes: number;
  netPay: number;
}

export interface DirectDepositDetail {
  accountType: AccountType;
  accountNumber: string;
  routingNumber: string;
  amount: number;
  percentage?: number;
}

export type AccountType = 'checking' | 'savings';

export interface TaxDocument {
  id: string;
  type: TaxDocumentType;
  year: number;
  description: string;
  fileUrl: string;
  isAvailable: boolean;
  generatedDate?: string;
}

export type TaxDocumentType = 'w2' | '1099' | 'w4' | 'state_tax' | 'other';

export interface DeductionInfo {
  id: string;
  name: string;
  description: string;
  type: DeductionType;
  amount: number;
  frequency: PayFrequency;
  isPreTax: boolean;
  isActive: boolean;
  startDate: string;
  endDate?: string;
}

export type DeductionType = 'insurance' | 'retirement' | 'savings' | 'loan' | 'garnishment' | 'other';
export type PayFrequency = 'weekly' | 'biweekly' | 'monthly' | 'annual';

export interface EarningInfo {
  id: string;
  name: string;
  description: string;
  type: EarningType;
  amount?: number;
  rate?: number;
  frequency: PayFrequency;
  isActive: boolean;
  isTaxable: boolean;
}

export type EarningType = 'salary' | 'hourly' | 'bonus' | 'commission' | 'overtime' | 'other';

export interface DirectDepositInfo {
  accounts: BankAccount[];
  isActive: boolean;
  lastUpdated: string;
  pendingChanges?: BankAccount[];
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountType: AccountType;
  accountNumber: string;
  routingNumber: string;
  percentage?: number;
  amount?: number;
  isPrimary: boolean;
  isActive: boolean;
}

export interface TaxWithholding {
  id: string;
  type: TaxType;
  description: string;
  rate: number;
  amount: number;
  isActive: boolean;
  exemptions: number;
  additionalAmount: number;
}

export type TaxType = 'federal' | 'state' | 'local' | 'social_security' | 'medicare' | 'other';

// Employee Training
export interface EmployeeTrainingData {
  enrolledTrainings: EnrolledTraining[];
  availableTrainings: AvailableTraining[];
  completedTrainings: CompletedTraining[];
  trainingPath: TrainingPath[];
  certifications: TrainingCertification[];
  learningGoals: LearningGoal[];
  progress: LearningProgress;
}

export interface EnrolledTraining {
  training: Training;
  enrollmentDate: string;
  startDate: string;
  expectedCompletionDate: string;
  progress: number;
  status: TrainingEnrollmentStatus;
  instructor?: Instructor;
  materials: TrainingMaterial[];
  assignments: Assignment[];
}

export type TrainingEnrollmentStatus = 'enrolled' | 'in_progress' | 'completed' | 'failed' | 'withdrawn';

export interface AvailableTraining {
  training: Training;
  eligibility: TrainingEligibility;
  prerequisites: string[];
  nextSession?: TrainingSession;
  waitlistPosition?: number;
}

export interface TrainingEligibility {
  isEligible: boolean;
  reason?: string;
  requiredRole?: string[];
  requiredExperience?: number;
  requiredCertifications?: string[];
}

export interface TrainingSession {
  id: string;
  startDate: string;
  endDate: string;
  location: string;
  instructor: Instructor;
  capacity: number;
  enrolled: number;
  waitlist: number;
}

export interface CompletedTraining {
  training: Training;
  completionDate: string;
  score?: number;
  grade?: string;
  certificate?: string;
  feedback?: string;
  credits: number;
}

export interface TrainingPath {
  id: string;
  name: string;
  description: string;
  category: string;
  level: TrainingLevel;
  estimatedDuration: number;
  trainings: PathTraining[];
  progress: number;
  isActive: boolean;
}

export type TrainingLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface PathTraining {
  training: Training;
  order: number;
  isRequired: boolean;
  status: PathTrainingStatus;
  completedDate?: string;
}

export type PathTrainingStatus = 'not_started' | 'available' | 'in_progress' | 'completed' | 'skipped';

export interface TrainingCertification {
  id: string;
  name: string;
  issuer: string;
  description: string;
  requirements: CertificationRequirement[];
  validityPeriod: number;
  renewalRequired: boolean;
  status: CertificationStatus;
  earnedDate?: string;
  expiryDate?: string;
  credentialId?: string;
}

export interface CertificationRequirement {
  type: RequirementType;
  description: string;
  isCompleted: boolean;
  completedDate?: string;
}

export type RequirementType = 'training' | 'exam' | 'experience' | 'project' | 'other';
export type CertificationStatus = 'available' | 'in_progress' | 'earned' | 'expired' | 'revoked';

export interface LearningGoal {
  id: string;
  title: string;
  description: string;
  category: string;
  targetSkill: string;
  currentLevel: SkillLevel;
  targetLevel: SkillLevel;
  targetDate: string;
  progress: number;
  status: GoalStatus;
  relatedTrainings: string[];
}

export interface LearningProgress {
  totalHours: number;
  completedHours: number;
  inProgressHours: number;
  certificationsEarned: number;
  skillsImproved: number;
  monthlyGoal: number;
  monthlyProgress: number;
  streakDays: number;
}

export interface Instructor {
  id: string;
  name: string;
  title: string;
  bio: string;
  expertise: string[];
  rating: number;
  avatar?: string;
}

export interface TrainingMaterial {
  id: string;
  title: string;
  type: MaterialType;
  url: string;
  duration?: number;
  isRequired: boolean;
  order: number;
}

export type MaterialType = 'video' | 'document' | 'presentation' | 'quiz' | 'assignment' | 'link';

export interface Assignment {
  id: string;
  title: string;
  description: string;
  type: AssignmentType;
  dueDate: string;
  maxScore: number;
  submittedDate?: string;
  score?: number;
  feedback?: string;
  status: AssignmentStatus;
}

export type AssignmentType = 'quiz' | 'project' | 'essay' | 'presentation' | 'practical';
export type AssignmentStatus = 'not_started' | 'in_progress' | 'submitted' | 'graded' | 'overdue';

// Priority type used across modules
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
