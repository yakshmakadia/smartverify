export type DocumentType =
  | 'AADHAAR_CARD'
  | 'PAN_CARD'
  | 'DEGREE_CERTIFICATE'
  | 'TENTH_MARKSHEET'
  | 'TWELFTH_MARKSHEET'
  | 'EXPERIENCE_LETTER'
  | 'OFFER_LETTER'
  | 'RELIEVING_LETTER';

export type DocumentCategory =
  | 'IDENTITY_PROOF'
  | 'EDUCATIONAL'
  | 'EMPLOYMENT'
  | 'JOINING';

export type DocumentStatus =
  | 'PENDING_UPLOAD'
  | 'UPLOADED'
  | 'PROCESSING'
  | 'EXTRACTED'
  | 'VALIDATED'
  | 'ACTION_REQUIRED'
  | 'REJECTED';

export type VerificationStatus =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'ACTION_REQUIRED'
  | 'PENDING_HR_REVIEW'
  | 'APPROVED'
  | 'REJECTED';

export interface ExtractedData {
  detectedType: string;
  isValidType: boolean;
  typeMatchScore: number;
  fullName?: string;
  dob?: string;
  idNumber?: string;
  fatherName?: string;
  gender?: string;
  institution?: string;
  degree?: string;
  yearOfPassing?: string;
  grade?: string;
  previousCompany?: string;
  designation?: string;
  relievingDate?: string;
  joiningDate?: string;
  offeredDesignation?: string;
  offeredJoiningDate?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  address?: string;
  confidenceScore: number;
  rawFields: Record<string, any>;
  validationNotes?: string[];
}

export interface DocumentRecord {
  id: string;
  employeeId: string;
  type: DocumentType;
  category: DocumentCategory;
  title: string;
  required: boolean;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  s3Key?: string;
  s3Url?: string;
  status: DocumentStatus;
  uploadedAt?: string;
  extractedAt?: string;
  extractedData?: ExtractedData;
  actionRequiredMessage?: string;
  validationIssues?: string[];
}

export interface CrossCheckResult {
  field: string;
  status: 'MATCH' | 'MISMATCH' | 'WARNING' | 'NOT_APPLICABLE';
  confidence: number;
  details: string;
  sources: {
    docType: DocumentType;
    docTitle: string;
    value: string;
  }[];
}

export interface DiscrepancyItem {
  id: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  affectedDocuments: DocumentType[];
  recommendedAction: string;
  resolved: boolean;
}

export interface VerificationSummary {
  id: string;
  employeeId: string;
  generatedAt: string;
  overallScore: number;
  recommendation: 'APPROVE' | 'REVIEW_REQUIRED' | 'REJECT';
  aiSummary: string;
  crossChecks: CrossCheckResult[];
  discrepancies: DiscrepancyItem[];
  approvedBy?: string;
  approvedAt?: string;
  hrRemarks?: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  temporaryPassword?: string;
  phone: string;
  designation: string;
  department: string;
  joiningDate: string;
  status: VerificationStatus;
  overallScore: number;
  documents: DocumentRecord[];
  verificationSummary?: VerificationSummary;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'HR' | 'EMPLOYEE';
  employeeId?: string;
  department?: string;
  token?: string;
}

export interface HRDashboardMetrics {
  totalEmployees: number;
  approvedCount: number;
  pendingCount: number;
  actionRequiredCount: number;
  rejectedCount: number;
  averageScore: number;
}

export type RequestType =
  | 'ONBOARDING_REQUEST'
  | 'DOCUMENT_REUPLOAD'
  | 'DOCUMENT_CORRECTION'
  | 'PROFILE_UPDATE'
  | 'ADDITIONAL_VERIFICATION'
  | 'MISSING_INFORMATION'
  | 'GENERAL_INSTRUCTION';

export type RequestStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'HISTORICAL';

export type RequestPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface EmployeeRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  type: RequestType;
  title: string;
  instructions: string;
  requiredAction: string;
  priority: RequestPriority;
  status: RequestStatus;
  dueDate?: string;
  targetDocumentType?: DocumentType;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  employeeResponseNote?: string;
}

export interface CreateOnboardingRequestPayload {
  employeeName: string;
  temporaryEmail: string;
  temporaryPassword: string;
  designation: string;
  department: string;
  joiningDate: string;
  onboardingInstructions: string;
  priority?: RequestPriority;
  dueDate?: string;
}

export interface CreateEmployeeRequestPayload {
  employeeId: string;
  type: RequestType;
  title: string;
  instructions: string;
  requiredAction: string;
  priority: RequestPriority;
  dueDate?: string;
  targetDocumentType?: DocumentType;
}

