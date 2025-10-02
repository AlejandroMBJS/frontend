// Base API types
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  status: 'success' | 'error';
  errors?: string[];
}

export interface PaginatedResponse<T = any> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  status: number;
  errors?: string[];
}

// User and Authentication types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'admin' | 'hr' | 'payroll' | 'employee' | 'manager';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

// Employee types
export interface Employee {
  id: string;
  userId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  department: string;
  position: string;
  manager?: string;
  hireDate: string;
  salary: number;
  status: EmployeeStatus;
  address?: Address;
  emergencyContact?: EmergencyContact;
  documents?: Document[];
  benefits?: Benefit[];
  performance?: PerformanceRecord[];
  attendance?: AttendanceRecord[];
  leaves?: LeaveRequest[];
  trainings?: Training[];
  createdAt: string;
  updatedAt: string;
}

export type EmployeeStatus = 'active' | 'inactive' | 'terminated' | 'on_leave';

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

export interface Document {
  id: string;
  type: DocumentType;
  name: string;
  url: string;
  uploadedAt: string;
  expiresAt?: string;
}

export type DocumentType = 'contract' | 'id' | 'resume' | 'certificate' | 'other';

// HR types
export interface Applicant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  status: ApplicantStatus;
  resume?: string;
  coverLetter?: string;
  appliedAt: string;
  interviews?: Interview[];
  notes?: Note[];
}

export type ApplicantStatus = 'applied' | 'screening' | 'interviewing' | 'offer' | 'hired' | 'rejected';

export interface Interview {
  id: string;
  applicantId: string;
  interviewerId: string;
  type: InterviewType;
  scheduledAt: string;
  duration: number;
  location?: string;
  meetingLink?: string;
  status: InterviewStatus;
  feedback?: string;
  rating?: number;
  notes?: string;
}

export type InterviewType = 'phone' | 'video' | 'in_person' | 'technical' | 'behavioral';
export type InterviewStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';

export interface Vacancy {
  id: string;
  title: string;
  department: string;
  description: string;
  requirements: string[];
  benefits: string[];
  salaryRange: SalaryRange;
  location: string;
  type: EmploymentType;
  status: VacancyStatus;
  priority: Priority;
  hiringManagerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SalaryRange {
  min: number;
  max: number;
  currency: string;
}

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'internship';
export type VacancyStatus = 'open' | 'closed' | 'on_hold' | 'filled';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

// Performance types
export interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewerId: string;
  period: string;
  type: ReviewType;
  status: ReviewStatus;
  overallRating: number;
  goals: Goal[];
  competencies: CompetencyRating[];
  feedback: string;
  developmentPlan?: string;
  createdAt: string;
  updatedAt: string;
}

export type ReviewType = 'annual' | 'quarterly' | 'monthly' | 'probation' | '360';
export type ReviewStatus = 'draft' | 'in_progress' | 'completed' | 'approved';

export interface Goal {
  id: string;
  title: string;
  description: string;
  target: string;
  achievement: string;
  rating: number;
  weight: number;
}

export interface CompetencyRating {
  competency: string;
  rating: number;
  comments?: string;
}

// Payroll types
export interface PayrollPeriod {
  id: string;
  name: string;
  type: PeriodType;
  startDate: string;
  endDate: string;
  payDate: string;
  status: PayrollStatus;
  year: number;
  month?: number;
  week?: number;
  days: number;
  isActive: boolean;
}

export type PeriodType = 'weekly' | 'biweekly' | 'monthly';
export type PayrollStatus = 'draft' | 'processing' | 'completed' | 'paid' | 'cancelled';

export interface PayrollConcept {
  id: string;
  code: string;
  name: string;
  type: ConceptType;
  category: string;
  isActive: boolean;
  isAutomatic: boolean;
  formula?: string;
  rate?: number;
}

export type ConceptType = 'earning' | 'deduction' | 'obligation';

export interface PayrollEntry {
  id: string;
  employeeId: string;
  periodId: string;
  conceptId: string;
  amount: number;
  quantity?: number;
  rate?: number;
  description?: string;
  isManual: boolean;
}

export interface PayrollSummary {
  id: string;
  employeeId: string;
  periodId: string;
  totalEarnings: number;
  totalDeductions: number;
  totalObligations: number;
  netPay: number;
  status: PayrollStatus;
  processedAt?: string;
}

// Attendance types
export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  clockIn?: string;
  clockOut?: string;
  breakStart?: string;
  breakEnd?: string;
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  status: AttendanceStatus;
  notes?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half_day' | 'holiday' | 'sick';

export interface TimeEntry {
  id: string;
  employeeId: string;
  date: string;
  realTime: string;
  adjustedTime: string;
  delay: number;
  type: TimeEntryType;
  description?: string;
  hours: number;
  extraType?: string;
  isApproved: boolean;
}

export type TimeEntryType = 'entrada' | 'salida' | 'break_start' | 'break_end';

// Leave types
export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  approverId?: string;
  approvedAt?: string;
  comments?: string;
  attachments?: string[];
}

export type LeaveType = 'vacation' | 'sick' | 'personal' | 'maternity' | 'paternity' | 'bereavement' | 'other';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface VacationBalance {
  id: string;
  employeeId: string;
  year: number;
  earnedDays: number;
  usedDays: number;
  remainingDays: number;
  monetaryValue: number;
  lastCalculated: string;
}

// Benefits types
export interface Benefit {
  id: string;
  name: string;
  description: string;
  type: BenefitType;
  provider?: string;
  cost: number;
  employeeContribution: number;
  companyContribution: number;
  isActive: boolean;
}

export type BenefitType = 'health' | 'dental' | 'vision' | 'life' | 'disability' | 'retirement' | 'other';

export interface EmployeeBenefit {
  id: string;
  employeeId: string;
  benefitId: string;
  enrolledAt: string;
  status: BenefitStatus;
  dependents?: Dependent[];
}

export type BenefitStatus = 'enrolled' | 'pending' | 'declined' | 'terminated';

export interface Dependent {
  name: string;
  relationship: string;
  dateOfBirth: string;
}

// Training types
export interface Training {
  id: string;
  title: string;
  description: string;
  type: TrainingType;
  provider: string;
  duration: number;
  cost: number;
  maxParticipants?: number;
  startDate: string;
  endDate: string;
  location?: string;
  isOnline: boolean;
  status: TrainingStatus;
  materials?: string[];
}

export type TrainingType = 'mandatory' | 'optional' | 'certification' | 'skill_development';
export type TrainingStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export interface EmployeeTraining {
  id: string;
  employeeId: string;
  trainingId: string;
  enrolledAt: string;
  completedAt?: string;
  status: TrainingParticipationStatus;
  score?: number;
  certificate?: string;
  feedback?: string;
}

export type TrainingParticipationStatus = 'enrolled' | 'in_progress' | 'completed' | 'failed' | 'dropped';

// Survey types
export interface Survey {
  id: string;
  title: string;
  description: string;
  type: SurveyType;
  questions: SurveyQuestion[];
  targetAudience: string[];
  startDate: string;
  endDate: string;
  status: SurveyStatus;
  isAnonymous: boolean;
  createdBy: string;
}

export type SurveyType = 'engagement' | 'satisfaction' | 'feedback' | 'pulse' | 'exit';
export type SurveyStatus = 'draft' | 'active' | 'closed' | 'archived';

export interface SurveyQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[];
  required: boolean;
  order: number;
}

export type QuestionType = 'text' | 'multiple_choice' | 'rating' | 'yes_no' | 'scale';

export interface SurveyResponse {
  id: string;
  surveyId: string;
  employeeId?: string;
  answers: SurveyAnswer[];
  submittedAt: string;
}

export interface SurveyAnswer {
  questionId: string;
  answer: string | number | string[];
}

// Incident types
export interface Incident {
  id: string;
  title: string;
  description: string;
  type: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  reportedBy: string;
  assignedTo?: string;
  reportedAt: string;
  resolvedAt?: string;
  location?: string;
  witnesses?: string[];
  attachments?: string[];
  actions?: IncidentAction[];
}

export type IncidentType = 'safety' | 'harassment' | 'discrimination' | 'policy_violation' | 'other';
export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IncidentStatus = 'reported' | 'investigating' | 'resolved' | 'closed';

export interface IncidentAction {
  id: string;
  description: string;
  takenBy: string;
  takenAt: string;
  type: ActionType;
}

export type ActionType = 'investigation' | 'disciplinary' | 'training' | 'policy_change' | 'other';

// Savings types
export interface SavingsAccount {
  id: string;
  employeeId: string;
  accountType: string;
  accountNumber: string;
  balance: number;
  employeeContrib: number;
  companyContrib: number;
  interestRate: number;
  isActive: boolean;
}

export interface SavingsTransaction {
  id: string;
  savingsAccountId: string;
  periodId: string;
  type: TransactionType;
  amount: number;
  description?: string;
  createdAt: string;
}

export type TransactionType = 'deposit' | 'withdrawal' | 'interest' | 'fee';

// Common utility types
export interface Note {
  id: string;
  content: string;
  createdBy: string;
  createdAt: string;
  isPrivate: boolean;
}

export interface Audit {
  id: string;
  entityType: string;
  entityId: string;
  action: AuditAction;
  changes: Record<string, any>;
  performedBy: string;
  performedAt: string;
  ipAddress?: string;
  userAgent?: string;
}

export type AuditAction = 'create' | 'update' | 'delete' | 'view' | 'export' | 'import';

// Dashboard and Analytics types
export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  newHires: number;
  turnoverRate: number;
  avgSalary: number;
  openVacancies: number;
  pendingLeaves: number;
  upcomingReviews: number;
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
}

// Filter and Search types
export interface FilterOptions {
  departments?: string[];
  positions?: string[];
  statuses?: string[];
  dateRange?: DateRange;
  salaryRange?: SalaryRange;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface SearchParams {
  query?: string;
  filters?: FilterOptions;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// Form types
export interface FormField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: Option[];
  validation?: ValidationRule[];
  placeholder?: string;
  helpText?: string;
}

export type FieldType = 'text' | 'email' | 'password' | 'number' | 'date' | 'select' | 'multiselect' | 'textarea' | 'checkbox' | 'radio' | 'file';

export interface Option {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface ValidationRule {
  type: ValidationType;
  value?: any;
  message: string;
}

export type ValidationType = 'required' | 'min' | 'max' | 'pattern' | 'custom';

// Table types
export interface TableColumn<T = any> {
  key: keyof T;
  title: string;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, record: T) => React.ReactNode;
  width?: number;
  align?: 'left' | 'center' | 'right';
}

export interface TableProps<T = any> {
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  pagination?: PaginationProps;
  selection?: SelectionProps<T>;
  actions?: TableAction<T>[];
}

export interface PaginationProps {
  current: number;
  total: number;
  pageSize: number;
  onChange: (page: number, pageSize: number) => void;
}

export interface SelectionProps<T = any> {
  selectedRowKeys: string[];
  onChange: (selectedRowKeys: string[], selectedRows: T[]) => void;
  type?: 'checkbox' | 'radio';
}

export interface TableAction<T = any> {
  key: string;
  label: string;
  icon?: React.ReactNode;
  onClick: (record: T) => void;
  disabled?: (record: T) => boolean;
  visible?: (record: T) => boolean;
}

// Export all types
export * from './employee';
export * from './hr';
export * from './payroll';
