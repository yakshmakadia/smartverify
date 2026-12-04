import React, { useState, useEffect } from 'react';
import {
  UserPlus,
  Send,
  ClipboardList,
  X,
  Calendar,
  Mail,
  Lock,
  Briefcase,
  Building,
  User,
  FileText,
  AlertCircle,
  CheckCircle2,
  Clock,
  Archive,
} from 'lucide-react';
import {
  Employee,
  EmployeeRequest,
  RequestType,
  RequestPriority,
  RequestStatus,
  DocumentType,
} from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface EmployeeRequestManagementProps {
  employees: Employee[];
  onDataChanged: () => void;
}

const REQUEST_TYPE_LABELS: Record<RequestType, string> = {
  ONBOARDING_REQUEST: 'Onboarding Request',
  DOCUMENT_REUPLOAD: 'Document Re-Upload',
  DOCUMENT_CORRECTION: 'Document Correction',
  PROFILE_UPDATE: 'Profile Update',
  ADDITIONAL_VERIFICATION: 'Additional Verification',
  MISSING_INFORMATION: 'Missing Information',
  GENERAL_INSTRUCTION: 'General HR Instruction',
};

const DOCUMENT_TYPE_OPTIONS: { value: DocumentType; label: string }[] = [
  { value: 'AADHAAR_CARD', label: 'Aadhaar Card' },
  { value: 'PAN_CARD', label: 'PAN Card' },
  { value: 'DEGREE_CERTIFICATE', label: 'Degree Certificate' },
  { value: 'TENTH_MARKSHEET', label: '10th Marksheet' },
  { value: 'TWELFTH_MARKSHEET', label: '12th Marksheet' },
  { value: 'EXPERIENCE_LETTER', label: 'Experience Letter' },
  { value: 'OFFER_LETTER', label: 'Offer Letter' },
  { value: 'RELIEVING_LETTER', label: 'Relieving Letter' },
];

export const EmployeeRequestManagement: React.FC<EmployeeRequestManagementProps> = ({
  employees,
  onDataChanged,
}) => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<EmployeeRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | RequestStatus>('ALL');
  const [modalMode, setModalMode] = useState<'onboarding' | 'followup' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Onboarding request form state
  const [employeeName, setEmployeeName] = useState('');
  const [temporaryEmail, setTemporaryEmail] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  const [onboardingInstructions, setOnboardingInstructions] = useState('');
  const [onboardingPriority, setOnboardingPriority] = useState<RequestPriority>('HIGH');
  const [onboardingDueDate, setOnboardingDueDate] = useState('');

  // Follow-up HR request form state
  const [targetEmployeeId, setTargetEmployeeId] = useState('');
  const [requestType, setRequestType] = useState<RequestType>('DOCUMENT_REUPLOAD');
  const [requestTitle, setRequestTitle] = useState('');
  const [requestInstructions, setRequestInstructions] = useState('');
  const [requiredAction, setRequiredAction] = useState('');
  const [requestPriority, setRequestPriority] = useState<RequestPriority>('HIGH');
  const [requestDueDate, setRequestDueDate] = useState('');
  const [targetDocumentType, setTargetDocumentType] = useState<DocumentType>('AADHAAR_CARD');

  const loadRequests = async () => {
    try {
      const data = await api.getHRRequests();
      setRequests(data);
    } catch (err) {
      console.error('Failed to load HR requests:', err);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [employees]);

  const resetOnboardingForm = () => {
    setEmployeeName('');
    setTemporaryEmail('');
    setTemporaryPassword('');
    setDesignation('');
    setDepartment('');
    setJoiningDate('');
    setOnboardingInstructions('');
    setOnboardingPriority('HIGH');
    setOnboardingDueDate('');
  };

  const resetFollowupForm = () => {
    setTargetEmployeeId(employees[0]?.id || '');
    setRequestType('DOCUMENT_REUPLOAD');
    setRequestTitle('');
    setRequestInstructions('');
    setRequiredAction('');
    setRequestPriority('HIGH');
    setRequestDueDate('');
    setTargetDocumentType('AADHAAR_CARD');
  };

  const handleCreateOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.createOnboardingRequest(
        {
          employeeName,
          temporaryEmail,
          temporaryPassword,
          designation,
          department,
          joiningDate,
          onboardingInstructions,
          priority: onboardingPriority,
          dueDate: onboardingDueDate || joiningDate,
        },
        user?.name || 'HR Administrator'
      );
      setModalMode(null);
      resetOnboardingForm();
      setSuccessMessage(
        `Onboarding request created for ${employeeName}. They can now sign in with ${temporaryEmail}.`
      );
      await loadRequests();
      onDataChanged();
    } catch (err: any) {
      setError(err.message || 'Failed to create onboarding request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const needsDoc =
        requestType === 'DOCUMENT_REUPLOAD' || requestType === 'DOCUMENT_CORRECTION';
      await api.createEmployeeRequest(
        {
          employeeId: targetEmployeeId,
          type: requestType,
          title: requestTitle,
          instructions: requestInstructions,
          requiredAction,
          priority: requestPriority,
          dueDate: requestDueDate || undefined,
          targetDocumentType: needsDoc ? targetDocumentType : undefined,
        },
        user?.name || 'HR Administrator'
      );
      setModalMode(null);
      resetFollowupForm();
      setSuccessMessage('Employee request created and assigned.');
      await loadRequests();
      onDataChanged();
    } catch (err: any) {
      setError(err.message || 'Failed to create employee request');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRequests =
    statusFilter === 'ALL'
      ? requests
      : requests.filter((r) => r.status === statusFilter);

  const getPriorityBadge = (priority: RequestPriority) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      case 'HIGH':
        return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'MEDIUM':
        return 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700';
    }
  };

  const getStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3 h-3" />
            Completed
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            <Clock className="w-3 h-3" />
            In Progress
          </span>
        );
      case 'HISTORICAL':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
            <Archive className="w-3 h-3" />
            Historical
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <AlertCircle className="w-3 h-3" />
            Pending
          </span>
        );
    }
  };

  return (
    <div className="relative z-10 space-y-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white tracking-[-0.02em]">
              Employee Request Management
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Create onboarding credentials &amp; instructions or assign follow-up document and verification requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setError(null);
              setSuccessMessage(null);
              resetFollowupForm();
              setModalMode('followup');
            }}
            disabled={employees.length === 0}
            className="px-3.5 py-2 rounded-xl bg-white/85 dark:bg-[#0c101d]/80 backdrop-blur-xl border border-zinc-200/80 dark:border-white/[0.08] hover:bg-zinc-50 dark:hover:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 text-xs font-semibold flex items-center gap-2 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Send HR Request</span>
          </button>

          <button
            onClick={() => {
              setError(null);
              setSuccessMessage(null);
              resetOnboardingForm();
              setModalMode('onboarding');
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm shadow-blue-600/20 flex items-center gap-2 transition active:scale-95"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Onboarding Request</span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-600 dark:text-emerald-400 hover:opacity-75"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white/70 dark:bg-[#0c101d]/80 backdrop-blur-xl rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] w-fit">
        {[
          { id: 'ALL', label: 'All Requests' },
          { id: 'PENDING', label: 'Pending' },
          { id: 'IN_PROGRESS', label: 'In Progress' },
          { id: 'COMPLETED', label: 'Completed' },
          { id: 'HISTORICAL', label: 'Historical' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id as 'ALL' | RequestStatus)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              statusFilter === tab.id
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Requests Table */}
      <div className="bg-white/85 dark:bg-[#0c101d]/80 backdrop-blur-xl rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden shadow-xs dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-50/70 dark:bg-white/[0.03] border-b border-zinc-200/80 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider text-[10px] font-mono">
                <th className="py-3.5 px-6">Employee</th>
                <th className="py-3.5 px-4">Request Type</th>
                <th className="py-3.5 px-4">Title &amp; Instructions</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400 italic">
                    {requests.length === 0
                      ? 'No onboarding requests created yet'
                      : 'No requests match the selected filter'}
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr
                    key={req.id}
                    className="hover:bg-blue-50/30 dark:hover:bg-blue-500/[0.04] transition"
                  >
                    <td className="py-4 px-6">
                      <div className="font-semibold text-zinc-950 dark:text-white">
                        {req.employeeName}
                      </div>
                      <div className="text-[11px] text-zinc-400 font-mono">
                        {req.employeeEmail}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 font-medium text-[11px]">
                        {REQUEST_TYPE_LABELS[req.type]}
                      </span>
                    </td>
                    <td className="py-4 px-4 max-w-md">
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {req.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                        {req.instructions}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold uppercase ${getPriorityBadge(
                          req.priority
                        )}`}
                      >
                        {req.priority}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono text-zinc-600 dark:text-zinc-300">
                      {req.dueDate || '—'}
                    </td>
                    <td className="py-4 px-6 text-right">{getStatusBadge(req.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create Onboarding Request */}
      {modalMode === 'onboarding' && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c101d] rounded-3xl shadow-2xl max-w-xl w-full border border-zinc-200 dark:border-white/[0.1] overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between bg-zinc-50/70 dark:bg-white/[0.03]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-600 text-white">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-950 dark:text-white text-sm">
                    Create Employee Onboarding Request
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Assigns temporary login credentials and onboarding instructions
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalMode(null)}
                className="p-1.5 rounded-xl hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateOnboarding} className="p-6 space-y-4 text-xs">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Employee Name
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={employeeName}
                      onChange={(e) => setEmployeeName(e.target.value)}
                      placeholder="Full name"
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Temporary Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={temporaryEmail}
                      onChange={(e) => setTemporaryEmail(e.target.value)}
                      placeholder="candidate@company.com"
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Temporary Password
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={temporaryPassword}
                      onChange={(e) => setTemporaryPassword(e.target.value)}
                      placeholder="Assign temporary password"
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Joining Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      required
                      value={joiningDate}
                      onChange={(e) => setJoiningDate(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Designation
                  </label>
                  <div className="relative">
                    <Briefcase className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="e.g. Cloud Engineer"
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Department
                  </label>
                  <div className="relative">
                    <Building className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Engineering"
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Priority
                  </label>
                  <select
                    value={onboardingPriority}
                    onChange={(e) => setOnboardingPriority(e.target.value as RequestPriority)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Due Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={onboardingDueDate}
                    onChange={(e) => setOnboardingDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Onboarding Instructions
                </label>
                <textarea
                  rows={3}
                  required
                  value={onboardingInstructions}
                  onChange={(e) => setOnboardingInstructions(e.target.value)}
                  placeholder="Provide clear onboarding instructions and required document details for the employee..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2 rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.06] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Create Onboarding Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Send Follow-up HR Request */}
      {modalMode === 'followup' && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0c101d] rounded-3xl shadow-2xl max-w-xl w-full border border-zinc-200 dark:border-white/[0.1] overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between bg-zinc-50/70 dark:bg-white/[0.03]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-600 text-white">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-950 dark:text-white text-sm">
                    Send HR Request / Instruction
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Immediately appears in the employee&apos;s Requests &amp; Instructions section
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalMode(null)}
                className="p-1.5 rounded-xl hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateFollowup} className="p-6 space-y-4 text-xs">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Select Employee
                  </label>
                  <select
                    required
                    value={targetEmployeeId}
                    onChange={(e) => setTargetEmployeeId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Request Type
                  </label>
                  <select
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value as RequestType)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                  >
                    {Object.entries(REQUEST_TYPE_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                {(requestType === 'DOCUMENT_REUPLOAD' ||
                  requestType === 'DOCUMENT_CORRECTION') && (
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      Target Document
                    </label>
                    <select
                      value={targetDocumentType}
                      onChange={(e) => setTargetDocumentType(e.target.value as DocumentType)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                    >
                      {DOCUMENT_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Priority
                  </label>
                  <select
                    value={requestPriority}
                    onChange={(e) => setRequestPriority(e.target.value as RequestPriority)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Due Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={requestDueDate}
                    onChange={(e) => setRequestDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Request Title
                </label>
                <input
                  type="text"
                  required
                  value={requestTitle}
                  onChange={(e) => setRequestTitle(e.target.value)}
                  placeholder="e.g. Re-upload clear copy of PAN Card"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Required Action
                </label>
                <input
                  type="text"
                  required
                  value={requiredAction}
                  onChange={(e) => setRequiredAction(e.target.value)}
                  placeholder="e.g. Upload a high-resolution PDF or PNG"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Detailed Instructions
                </label>
                <textarea
                  rows={3}
                  required
                  value={requestInstructions}
                  onChange={(e) => setRequestInstructions(e.target.value)}
                  placeholder="Explain what the employee needs to do..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2 rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.06] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
