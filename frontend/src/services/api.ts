import {
  Employee,
  HRDashboardMetrics,
  UserProfile,
  VerificationSummary,
  DocumentType,
  DocumentRecord,
  EmployeeRequest,
  CreateOnboardingRequestPayload,
  CreateEmployeeRequestPayload,
  RequestStatus,
} from '../types';

/**
 * Configure VITE_API_BASE_URL in .env when connecting to the Python AWS Lambda API Gateway.
 * When empty, the frontend uses browser localStorage persistence with zero hardcoded demo data.
 */
const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || '';
const USE_PORTAL_API = Boolean(API_BASE) && (import.meta as any).env?.VITE_ENABLE_PORTAL_API === 'true';

const EMPLOYEES_STORAGE_KEY = 'smartverify_employees_store';
const REQUESTS_STORAGE_KEY = 'smartverify_requests_store';

interface StoredEmployee extends Employee {
  temporaryPassword?: string;
}

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('smartverify_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const DOCUMENT_TEMPLATE: {
  type: DocumentType;
  category: DocumentRecord['category'];
  title: string;
  required: boolean;
}[] = [
  // 1. Identity Documents
  { type: 'AADHAAR_CARD', category: 'IDENTITY_PROOF', title: 'Aadhaar Card', required: true },
  { type: 'PAN_CARD', category: 'IDENTITY_PROOF', title: 'PAN Card', required: true },
  // 2. Educational Documents
  { type: 'DEGREE_CERTIFICATE', category: 'EDUCATIONAL', title: 'Degree Certificate', required: true },
  { type: 'TENTH_MARKSHEET', category: 'EDUCATIONAL', title: '10th Marksheet', required: true },
  { type: 'TWELFTH_MARKSHEET', category: 'EDUCATIONAL', title: '12th Marksheet', required: true },
  // 3. Employment Documents
  { type: 'EXPERIENCE_LETTER', category: 'EMPLOYMENT', title: 'Experience Letter', required: true },
  // 4. Joining Documents
  { type: 'OFFER_LETTER', category: 'JOINING', title: 'Offer Letter', required: true },
  { type: 'RELIEVING_LETTER', category: 'JOINING', title: 'Relieving Letter', required: true },
];

function readEmployeesStore(): StoredEmployee[] {
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    const list: StoredEmployee[] = raw ? JSON.parse(raw) : [];
    return list.map((emp) => {
      const byType = new Map(emp.documents.map((d) => [d.type, d]));
      const syncedDocs: DocumentRecord[] = DOCUMENT_TEMPLATE.map((tpl) => {
        const existing = byType.get(tpl.type);
        if (existing) {
          return {
            ...existing,
            category: tpl.category,
            title: tpl.title,
            required: tpl.required,
          };
        }
        return {
          id: `DOC-${emp.id}-${tpl.type}`,
          employeeId: emp.id,
          type: tpl.type,
          category: tpl.category,
          title: tpl.title,
          required: tpl.required,
          status: 'PENDING_UPLOAD',
        };
      });
      return { ...emp, documents: syncedDocs };
    });
  } catch {
    return [];
  }
}

function writeEmployeesStore(employees: StoredEmployee[]): void {
  localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(employees));
}

function readRequestsStore(): EmployeeRequest[] {
  try {
    const raw = localStorage.getItem(REQUESTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeRequestsStore(requests: EmployeeRequest[]): void {
  localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(requests));
}

function buildDefaultDocuments(employeeId: string): DocumentRecord[] {
  return DOCUMENT_TEMPLATE.map((item) => ({
    id: `DOC-${employeeId}-${item.type}`,
    employeeId,
    type: item.type,
    category: item.category,
    title: item.title,
    required: item.required,
    status: 'PENDING_UPLOAD',
  }));
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read uploaded file'));
    reader.readAsDataURL(file);
  });
}

const LAMBDA_DOC_TYPE_MAP: Record<DocumentType, string> = {
  AADHAAR_CARD: 'aadhaar',
  PAN_CARD: 'pan',
  DEGREE_CERTIFICATE: 'education',
  TENTH_MARKSHEET: 'education',
  TWELFTH_MARKSHEET: 'education',
  EXPERIENCE_LETTER: 'experience',
  OFFER_LETTER: 'offer_letter',
  RELIEVING_LETTER: 'relieving_letter',
};

function deriveNameFromEmail(email: string): string {
  const localPart = email.split('@')[0] || 'HR User';
  return localPart
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export const api = {
  // Authentication
  async login(
    email: string,
    password?: string,
    role: 'HR' | 'EMPLOYEE' = 'EMPLOYEE'
  ): Promise<{ token: string; user: UserProfile }> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Authentication failed');
      }
      return res.json();
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new Error('Please enter both email address and password.');
    }

    if (role === 'HR') {
      const user: UserProfile = {
        id: `USR-HR-${Date.now()}`,
        email: normalizedEmail,
        name: deriveNameFromEmail(normalizedEmail),
        role: 'HR',
        department: 'People Operations',
      };
      return {
        token: `sv-hr-${btoa(normalizedEmail)}-${Date.now()}`,
        user,
      };
    }

    // Employee login: validate against HR-created onboarding credentials
    const employees = readEmployeesStore();
    const matched = employees.find(
      (emp) => emp.email.toLowerCase() === normalizedEmail
    );

    if (!matched || matched.temporaryPassword !== password) {
      throw new Error(
        'Invalid temporary email or password. Please use the credentials assigned by HR.'
      );
    }

    const user: UserProfile = {
      id: `USR-${matched.id}`,
      email: matched.email,
      name: matched.name,
      role: 'EMPLOYEE',
      employeeId: matched.id,
      department: matched.department,
    };

    return {
      token: `sv-emp-${matched.id}-${Date.now()}`,
      user,
    };
  },

  async getMe(): Promise<{ user: UserProfile }> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error('Failed to fetch user session');
      return res.json();
    }

    const saved = localStorage.getItem('smartverify_user');
    if (!saved) throw new Error('No active session');
    return { user: JSON.parse(saved) };
  },

  // Employee Portal
  async getCurrentEmployee(): Promise<Employee> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/employees/me`, {
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error('Failed to load employee onboarding details');
      return res.json();
    }

    const saved = localStorage.getItem('smartverify_user');
    if (!saved) throw new Error('No active employee session');
    const user: UserProfile = JSON.parse(saved);
    if (!user.employeeId) throw new Error('Employee ID missing from session');
    return this.getEmployeeById(user.employeeId);
  },

  async getEmployeeById(id: string): Promise<Employee> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/employees/${id}`, {
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error(`Employee ${id} not found`);
      return res.json();
    }

    const employees = readEmployeesStore();
    const found = employees.find((e) => e.id === id);
    if (!found) throw new Error(`Employee ${id} not found`);
    const { temporaryPassword: _pw, ...safeEmployee } = found;
    return safeEmployee;
  },

  // Documents & Processing (ready for Python AWS Lambda integration)
  async requestPresignedUploadUrl(
    employeeId: string,
    documentType: DocumentType,
    fileName: string,
    fileSize: number,
    mimeType: string
  ): Promise<{ uploadUrl: string; s3Key: string; documentId: string }> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/documents/presigned-url`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ employeeId, documentType, fileName, fileSize, mimeType }),
      });
      if (!res.ok) throw new Error('Failed to generate pre-signed upload URL');
      return res.json();
    }

    return {
      uploadUrl: '',
      s3Key: `pending-lambda-s3/${employeeId}/${documentType}/${fileName}`,
      documentId: `DOC-${employeeId}-${documentType}`,
    };
  },

  async uploadDocument(
    employeeId: string,
    document: DocumentRecord,
    file: File
  ): Promise<{ success: boolean; document: DocumentRecord; message: string }> {
    if (API_BASE) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        throw new Error(`Unsupported file type: ${file.type || 'unknown'}. Please upload PDF, PNG, or JPG.`);
      }
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('File exceeds the 10 MB size limit.');
      }

      // 1) Ask API Gateway / Lambda for a pre-signed S3 PUT URL for this specific employee & document
      const urlRes = await fetch(`${API_BASE}/upload-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: employeeId,
          doc_type: LAMBDA_DOC_TYPE_MAP[document.type],
          filename: file.name,
          content_type: file.type,
        }),
      });

      const info = await urlRes.json().catch(() => ({}));
      if (!urlRes.ok || !info.upload_url) {
        throw new Error(info.error || info.message || 'Failed to generate pre-signed upload URL');
      }

      // 2) PUT the raw File directly to S3 with only Content-Type header
      const s3Res = await fetch(info.upload_url, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });

      if (!s3Res.ok) {
        const errText = await s3Res.text().catch(() => '');
        throw new Error(`S3 upload failed (${s3Res.status})${errText ? `: ${errText}` : ''}`);
      }

      // 3) Confirm the object exists in S3
      const checkRes = await fetch(`${API_BASE}/check-upload?key=${encodeURIComponent(info.key)}`);
      if (!checkRes.ok) {
        throw new Error(`Upload verification failed (${checkRes.status})`);
      }

      // 4) Persist metadata & local preview URL in portal storage if using local portal state
      const dataUrl = await readFileAsDataUrl(file);
      const now = new Date().toISOString();

      if (!USE_PORTAL_API) {
        const employees = readEmployeesStore();
        const empIndex = employees.findIndex((e) => e.id === employeeId);
        if (empIndex !== -1) {
          const emp = employees[empIndex];
          emp.documents = emp.documents.map((doc) =>
            doc.type === document.type
              ? {
                  ...doc,
                  fileName: file.name,
                  fileSize: file.size,
                  mimeType: file.type,
                  s3Key: info.key,
                  s3Url: dataUrl,
                  status: 'UPLOADED',
                  uploadedAt: now,
                  actionRequiredMessage: undefined,
                }
              : doc
          );
          emp.status = 'IN_PROGRESS';
          emp.updatedAt = now;
          employees[empIndex] = emp;
          writeEmployeesStore(employees);
        }
      }

      return {
        success: true,
        document: {
          ...document,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          s3Key: info.key,
          s3Url: dataUrl,
          status: 'UPLOADED',
          uploadedAt: now,
          actionRequiredMessage: undefined,
        },
        message: `Uploaded to S3 (${info.key})`,
      };
    }

    return this.uploadDocumentDirect(employeeId, document.type, file);
  },

  async uploadDocumentDirect(
    employeeId: string,
    documentType: DocumentType,
    file: File
  ): Promise<{ success: boolean; document: DocumentRecord; message: string }> {
    if (USE_PORTAL_API) {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_BASE}/documents/upload-direct/${employeeId}/${documentType}`, {
        method: 'POST',
        headers: { ...getAuthHeader() },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to upload and process document');
      }
      return res.json();
    }

    // Frontend-only local persistence until Python AWS Lambda backend is connected
    const employees = readEmployeesStore();
    const empIndex = employees.findIndex((e) => e.id === employeeId);
    if (empIndex === -1) throw new Error('Employee record not found');

    const dataUrl = await readFileAsDataUrl(file);
    const now = new Date().toISOString();
    const emp = employees[empIndex];
    let updatedDoc: DocumentRecord | null = null;

    emp.documents = emp.documents.map((doc) => {
      if (doc.type !== documentType) return doc;
      updatedDoc = {
        ...doc,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || 'application/pdf',
        s3Url: dataUrl,
        status: 'UPLOADED',
        uploadedAt: now,
        actionRequiredMessage: undefined,
      };
      return updatedDoc;
    });

    if (!updatedDoc) throw new Error('Document type not found in checklist');

    emp.status = 'IN_PROGRESS';
    emp.updatedAt = now;
    employees[empIndex] = emp;
    writeEmployeesStore(employees);

    return {
      success: true,
      document: updatedDoc,
      message: 'Document queued for backend verification.',
    };
  },

  async triggerCrossVerification(employeeId: string): Promise<VerificationSummary> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/documents/cross-verify/${employeeId}`, {
        method: 'POST',
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error('Failed to trigger cross-verification engine');
      const data = await res.json();
      return data.summary;
    }

    const now = new Date().toISOString();
    return {
      id: `VER-${employeeId}-${Date.now()}`,
      employeeId,
      generatedAt: now,
      overallScore: 0,
      recommendation: 'REVIEW_REQUIRED',
      aiSummary:
        'Documents uploaded. Automated AI verification will run once connected to the Python AWS Lambda backend.',
      crossChecks: [],
      discrepancies: [],
    };
  },

  // HR Service
  async getHRMetrics(): Promise<HRDashboardMetrics> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/hr/metrics`, {
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error('Failed to load HR metrics');
      return res.json();
    }

    const employees = readEmployeesStore();
    const totalEmployees = employees.length;
    const approvedCount = employees.filter((e) => e.status === 'APPROVED').length;
    const pendingCount = employees.filter(
      (e) => e.status === 'PENDING_HR_REVIEW' || e.status === 'NOT_STARTED' || e.status === 'IN_PROGRESS'
    ).length;
    const actionRequiredCount = employees.filter((e) => e.status === 'ACTION_REQUIRED').length;
    const rejectedCount = employees.filter((e) => e.status === 'REJECTED').length;
    const scored = employees.filter((e) => e.overallScore > 0);
    const averageScore =
      scored.length > 0
        ? Math.round(scored.reduce((acc, e) => acc + e.overallScore, 0) / scored.length)
        : 0;

    return {
      totalEmployees,
      approvedCount,
      pendingCount,
      actionRequiredCount,
      rejectedCount,
      averageScore,
    };
  },

  async getHREmployees(status?: string, search?: string): Promise<Employee[]> {
    if (USE_PORTAL_API) {
      const params = new URLSearchParams();
      if (status) params.append('status', status);
      if (search) params.append('search', search);

      const res = await fetch(`${API_BASE}/hr/employees?${params.toString()}`, {
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error('Failed to list employees for HR');
      return res.json();
    }

    let employees: Employee[] = readEmployeesStore();

    if (status && status !== 'ALL') {
      employees = employees.filter((e) => e.status === status);
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      employees = employees.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q)
      );
    }

    return employees;
  },

  async getHREmployeeDetails(id: string): Promise<Employee> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/hr/employees/${id}`, {
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error(`Failed to load employee ${id} details`);
      return res.json();
    }

    const employees = readEmployeesStore();
    const found = employees.find((e) => e.id === id);
    if (!found) throw new Error(`Employee ${id} not found`);
    return found;
  },

  async deleteEmployee(id: string): Promise<void> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/hr/employees/${id}`, {
        method: 'DELETE',
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error(`Failed to remove employee ${id}`);
      return;
    }

    const employees = readEmployeesStore().filter((e) => e.id !== id);
    writeEmployeesStore(employees);

    const requests = readRequestsStore().filter((r) => r.employeeId !== id);
    writeRequestsStore(requests);
  },

  async reviewEmployee(
    id: string,
    action: 'APPROVE' | 'REQUEST_CORRECTION' | 'REJECT',
    reviewerName: string,
    remarks?: string
  ): Promise<Employee> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/hr/review/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ action, reviewerName, remarks }),
      });
      if (!res.ok) throw new Error('Failed to submit HR review decision');
      const data = await res.json();
      return data.employee;
    }

    const employees = readEmployeesStore();
    const idx = employees.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Employee not found');

    const now = new Date().toISOString();
    const statusMap: Record<typeof action, Employee['status']> = {
      APPROVE: 'APPROVED',
      REQUEST_CORRECTION: 'ACTION_REQUIRED',
      REJECT: 'REJECTED',
    };

    employees[idx] = {
      ...employees[idx],
      status: statusMap[action],
      updatedAt: now,
      verificationSummary: employees[idx].verificationSummary
        ? {
            ...employees[idx].verificationSummary!,
            approvedBy: reviewerName,
            approvedAt: now,
            hrRemarks: remarks,
          }
        : undefined,
    };

    writeEmployeesStore(employees);

    if (action === 'REQUEST_CORRECTION') {
      await this.createEmployeeRequest(
        {
          employeeId: id,
          type: 'DOCUMENT_CORRECTION',
          title: 'Document Correction Requested by HR',
          instructions: remarks || 'Please review and correct your submitted onboarding documents.',
          requiredAction: 'Review HR feedback and upload corrected documentation.',
          priority: 'HIGH',
        },
        reviewerName
      );
    }

    const { temporaryPassword: _pw, ...safeEmployee } = employees[idx];
    return safeEmployee;
  },

  // Employee Request Management (HR -> Employee)
  async createOnboardingRequest(
    payload: CreateOnboardingRequestPayload,
    createdBy: string
  ): Promise<{ employee: Employee; request: EmployeeRequest }> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/hr/onboarding-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ ...payload, createdBy }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to create onboarding request');
      }
      return res.json();
    }

    const employees = readEmployeesStore();
    const normalizedEmail = payload.temporaryEmail.trim().toLowerCase();

    if (employees.some((e) => e.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An employee with this temporary email address already exists.');
    }

    const now = new Date().toISOString();
    const employeeId = `EMP-${new Date().getFullYear()}-${String(employees.length + 1).padStart(3, '0')}`;

    const newEmployee: StoredEmployee = {
      id: employeeId,
      name: payload.employeeName.trim(),
      email: normalizedEmail,
      temporaryPassword: payload.temporaryPassword,
      phone: '',
      designation: payload.designation.trim(),
      department: payload.department.trim(),
      joiningDate: payload.joiningDate,
      status: 'NOT_STARTED',
      overallScore: 0,
      documents: buildDefaultDocuments(employeeId),
      createdAt: now,
      updatedAt: now,
    };

    employees.unshift(newEmployee);
    writeEmployeesStore(employees);

    const requests = readRequestsStore();
    const newRequest: EmployeeRequest = {
      id: `REQ-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      employeeId,
      employeeName: newEmployee.name,
      employeeEmail: newEmployee.email,
      type: 'ONBOARDING_REQUEST',
      title: `Onboarding Request — ${newEmployee.designation}`,
      instructions: payload.onboardingInstructions.trim(),
      requiredAction: 'Complete onboarding checklist and upload all required verification documents.',
      priority: payload.priority || 'HIGH',
      status: 'PENDING',
      dueDate: payload.dueDate || payload.joiningDate,
      createdBy,
      createdAt: now,
      updatedAt: now,
    };

    requests.unshift(newRequest);
    writeRequestsStore(requests);

    const { temporaryPassword: _pw, ...safeEmployee } = newEmployee;
    return { employee: safeEmployee, request: newRequest };
  },

  async createEmployeeRequest(
    payload: CreateEmployeeRequestPayload,
    createdBy: string
  ): Promise<EmployeeRequest> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/hr/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ ...payload, createdBy }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to create employee request');
      }
      return res.json();
    }

    const employees = readEmployeesStore();
    const empIndex = employees.findIndex((e) => e.id === payload.employeeId);
    if (empIndex === -1) throw new Error('Target employee not found.');

    const emp = employees[empIndex];
    const now = new Date().toISOString();

    // If HR requests a document re-upload or correction for a specific document, flag it
    if (
      (payload.type === 'DOCUMENT_REUPLOAD' || payload.type === 'DOCUMENT_CORRECTION') &&
      payload.targetDocumentType
    ) {
      emp.documents = emp.documents.map((doc) =>
        doc.type === payload.targetDocumentType
          ? {
              ...doc,
              status: 'ACTION_REQUIRED',
              actionRequiredMessage: payload.instructions,
            }
          : doc
      );
      emp.status = 'ACTION_REQUIRED';
      emp.updatedAt = now;
      employees[empIndex] = emp;
      writeEmployeesStore(employees);
    }

    const requests = readRequestsStore();
    const newRequest: EmployeeRequest = {
      id: `REQ-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      employeeId: emp.id,
      employeeName: emp.name,
      employeeEmail: emp.email,
      type: payload.type,
      title: payload.title.trim(),
      instructions: payload.instructions.trim(),
      requiredAction: payload.requiredAction.trim(),
      priority: payload.priority,
      status: 'PENDING',
      dueDate: payload.dueDate,
      targetDocumentType: payload.targetDocumentType,
      createdBy,
      createdAt: now,
      updatedAt: now,
    };

    requests.unshift(newRequest);
    writeRequestsStore(requests);

    return newRequest;
  },

  async getHRRequests(): Promise<EmployeeRequest[]> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/hr/requests`, {
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error('Failed to load HR requests');
      return res.json();
    }

    return readRequestsStore();
  },

  async getEmployeeRequests(employeeId: string): Promise<EmployeeRequest[]> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/employees/${employeeId}/requests`, {
        headers: { ...getAuthHeader() },
      });
      if (!res.ok) throw new Error('Failed to load employee requests');
      return res.json();
    }

    return readRequestsStore().filter((r) => r.employeeId === employeeId);
  },

  async updateEmployeeRequestStatus(
    requestId: string,
    status: RequestStatus,
    employeeResponseNote?: string
  ): Promise<EmployeeRequest> {
    if (USE_PORTAL_API) {
      const res = await fetch(`${API_BASE}/requests/${requestId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ status, employeeResponseNote }),
      });
      if (!res.ok) throw new Error('Failed to update request status');
      return res.json();
    }

    const requests = readRequestsStore();
    const idx = requests.findIndex((r) => r.id === requestId);
    if (idx === -1) throw new Error('Request not found');

    const now = new Date().toISOString();
    requests[idx] = {
      ...requests[idx],
      status,
      updatedAt: now,
      completedAt: status === 'COMPLETED' ? now : requests[idx].completedAt,
      employeeResponseNote: employeeResponseNote ?? requests[idx].employeeResponseNote,
    };

    writeRequestsStore(requests);
    return requests[idx];
  },
};
