import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  Sparkles,
  FileText,
  User,
  Building,
  Calendar,
  Layers,
  RefreshCw,
  Send,
  MessageSquare,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Employee, DocumentRecord, DocumentCategory } from '../types';
import { api } from '../services/api';
import { VerificationBadge } from '../components/VerificationBadge';
import { HRVerificationReport } from '../components/HRVerificationReport';
import { DocumentCard } from '../components/DocumentCard';
import { DocumentPreviewModal } from '../components/DocumentPreviewModal';
import { exportVerificationReportPdf } from '../utils/reportExporter';
import { useAuth } from '../context/AuthContext';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { CountUp } from '../components/reactbits/CountUp';
import { StarBorder } from '../components/reactbits/StarBorder';
import { ShinyText } from '../components/reactbits/ShinyText';
import { MirageBackdrop } from '../components/reactbits/MirageBackdrop';

interface DetailProps {
  employeeId: string;
  onBack: () => void;
}

export const EmployeeReviewDetail: React.FC<DetailProps> = ({ employeeId, onBack }) => {
  const { user } = useAuth();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'report' | 'documents'>('report');
  const [activePreviewDoc, setActivePreviewDoc] = useState<DocumentRecord | null>(null);
  const [actionModal, setActionModal] = useState<'CORRECTION' | 'REJECT' | null>(null);
  const [remarks, setRemarks] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  const loadEmployeeDetails = async () => {
    try {
      setLoading(true);
      const data = await api.getHREmployeeDetails(employeeId);
      setEmployee(data);
    } catch (err) {
      console.error('Error fetching employee review details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployeeDetails();
  }, [employeeId]);

  const handleApprove = async () => {
    if (!employee) return;
    setSubmittingAction(true);
    try {
      const updated = await api.reviewEmployee(
        employee.id,
        'APPROVE',
        user?.name || 'HR Specialist',
        'All documents cross-verified successfully by AI Verification Engine. Onboarding approved.'
      );
      setEmployee(updated);

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch (err) {
      console.error('Approval failed:', err);
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleModalSubmit = async () => {
    if (!employee || !actionModal) return;
    setSubmittingAction(true);
    try {
      const actionType = actionModal === 'CORRECTION' ? 'REQUEST_CORRECTION' : 'REJECT';
      const updated = await api.reviewEmployee(
        employee.id,
        actionType,
        user?.name || 'HR Specialist',
        remarks || (actionModal === 'CORRECTION' ? 'Please correct documents.' : 'Onboarding rejected.')
      );
      setEmployee(updated);
      setActionModal(null);
      setRemarks('');
    } catch (err) {
      console.error('Review action failed:', err);
    } finally {
      setSubmittingAction(false);
    }
  };

  if (loading || !employee) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-blue-600 dark:text-sky-400 animate-spin" />
      </div>
    );
  }

  const isApproved = employee.status === 'APPROVED';

  return (
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-28">
      <MirageBackdrop />
      {/* Back button and Breadcrumb */}
      <div className="relative z-10 flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition py-1.5 px-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Candidate Directory</span>
        </button>
      </div>

      {/* Hero Candidate Card */}
      <SpotlightCard
        className="bg-white dark:bg-[#111216] rounded-3xl border border-zinc-200/90 dark:border-white/[0.08] p-6 sm:p-8 transition-colors"
        spotlightColor="rgba(37, 99, 235, 0.14)"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 text-white flex items-center justify-center font-semibold text-2xl shadow-sm shrink-0">
              {employee.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-white tracking-[-0.03em]">
                  {employee.name}
                </h1>
                <VerificationBadge status={employee.status} size="md" />
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-mono">{employee.id}</span>
                <span>&bull;</span>
                <span>{employee.designation}</span>
                <span>&bull;</span>
                <span>{employee.department}</span>
                <span>&bull;</span>
                <span>Target Joining: {employee.joiningDate}</span>
              </div>
            </div>
          </div>

          {/* PDF Export */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => exportVerificationReportPdf(employee)}
              className="p-3 rounded-2xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.12] text-zinc-700 dark:text-zinc-200 transition border border-zinc-200 dark:border-white/[0.08]"
              title="Download Verification PDF"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Existing HR Remarks if any */}
        {employee.verificationSummary?.hrRemarks && (
          <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-white/[0.08] text-xs text-zinc-600 dark:text-zinc-300 bg-zinc-50/80 dark:bg-white/[0.04] rounded-2xl p-4">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mb-1">
              HR Review Notes ({employee.verificationSummary.approvedBy || 'HR'}):
            </span>
            <p className="italic text-zinc-600 dark:text-zinc-400">{employee.verificationSummary.hrRemarks}</p>
          </div>
        )}
      </SpotlightCard>

      {/* Workspace Tabs (Only 2 tabs now: Report & Documents) */}
      <div className="relative z-10 flex items-center space-x-2 border-b border-zinc-200/80 dark:border-white/[0.08] pb-3">
        <button
          onClick={() => setActiveTab('report')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'report'
              ? 'bg-zinc-900 dark:bg-blue-600 text-white shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-sky-400" />
          <span>AI Verification Analysis</span>
        </button>

        <button
          onClick={() => setActiveTab('documents')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'documents'
              ? 'bg-zinc-900 dark:bg-blue-600 text-white shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Document Vault &amp; Previews ({employee.documents.length})</span>
        </button>
      </div>

      {/* Tab 1: AI Verification & Risk Report */}
      {activeTab === 'report' && (
        <HRVerificationReport
          employee={employee}
          onRefreshCrossVerification={() => loadEmployeeDetails()}
        />
      )}

      {/* Tab 2: Document Vault Grouped by Category */}
      {activeTab === 'documents' && (
        <div className="space-y-8">
          {(
            [
              { category: 'IDENTITY_PROOF', title: 'Identity Documents' },
              { category: 'EDUCATIONAL', title: 'Educational Documents' },
              { category: 'EMPLOYMENT', title: 'Employment Documents' },
              { category: 'JOINING', title: 'Joining Documents' },
            ] as { category: DocumentCategory; title: string }[]
          ).map((section) => {
            const sectionDocs = employee.documents.filter((d) => d.category === section.category);
            if (sectionDocs.length === 0) return null;
            return (
              <div key={section.category} className="space-y-3.5">
                <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider font-mono">
                  {section.title}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {sectionDocs.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      isReadOnly={true}
                      onUploadClick={() => {}}
                      onPreviewClick={(d) => setActivePreviewDoc(d)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sticky Bottom HR Decision Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/85 dark:bg-[#050811]/90 backdrop-blur-2xl border-t border-zinc-200/80 dark:border-white/[0.08] py-3.5 px-6 shadow-2xl transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">HR Review Decision:</span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Candidate status is currently{' '}
              <span className="font-semibold text-zinc-900 dark:text-zinc-200">{employee.status}</span>
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActionModal('REJECT')}
              disabled={submittingAction}
              className="px-4 py-2 rounded-xl bg-white dark:bg-[#0c101d] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 text-xs font-semibold transition active:scale-95 disabled:opacity-50"
            >
              Reject Onboarding
            </button>

            <button
              onClick={() => setActionModal('CORRECTION')}
              disabled={submittingAction}
              className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold transition active:scale-95 disabled:opacity-50"
            >
              Request Action / Correction
            </button>

            {isApproved ? (
              <button
                disabled
                className="px-5 py-2.5 rounded-xl text-xs font-bold shadow-md inline-flex items-center gap-2 bg-emerald-600 text-white cursor-default whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">Approved & Onboarded</span>
              </button>
            ) : (
              <StarBorder
                as="button"
                color="#2563eb"
                speed="3.5s"
                onClick={handleApprove}
                disabled={submittingAction}
                className="rounded-xl shadow-sm bg-blue-600 hover:bg-blue-500 text-white transition active:scale-95 disabled:opacity-50"
                innerClassName="px-5 py-2.5 inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold text-xs"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">{submittingAction ? 'Processing...' : 'Approve Onboarding'}</span>
              </StarBorder>
            )}
          </div>
        </div>
      </div>

      {/* Document Preview Modal */}
      {activePreviewDoc && (
        <DocumentPreviewModal
          document={activePreviewDoc}
          onClose={() => setActivePreviewDoc(null)}
        />
      )}

      {/* HR Action Modal (Request Correction or Reject) */}
      {actionModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white/95 dark:bg-[#0c101d]/95 backdrop-blur-2xl rounded-3xl max-w-md w-full p-6 shadow-2xl border border-zinc-200/80 dark:border-white/[0.1] space-y-4">
            <div className="flex items-center space-x-3">
              <div
                className={`p-2.5 rounded-xl ${
                  actionModal === 'CORRECTION'
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                }`}
              >
                {actionModal === 'CORRECTION' ? (
                  <MessageSquare className="w-5 h-5" />
                ) : (
                  <XCircle className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="font-semibold text-zinc-950 dark:text-white text-base">
                  {actionModal === 'CORRECTION'
                    ? 'Request Correction from Employee'
                    : 'Reject Candidate Onboarding'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {actionModal === 'CORRECTION'
                    ? 'Send feedback for the candidate to re-upload required documents'
                    : 'Specify reason for rejection'}
                </p>
              </div>
            </div>

            <textarea
              rows={4}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={
                actionModal === 'CORRECTION'
                  ? 'e.g., Please upload a clearer copy of your PAN Card. The previous upload was an electricity invoice.'
                  : 'e.g., Critical discrepancy in employment timeline and experience verification.'
              }
              className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-brand-500 focus:outline-hidden"
            />

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setActionModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleModalSubmit}
                disabled={submittingAction}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition active:scale-95 ${
                  actionModal === 'CORRECTION'
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {submittingAction ? 'Submitting...' : 'Send Decision'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
