import React, { useState, useEffect } from 'react';
import {
  User,
  Calendar,
  Briefcase,
  Building,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Upload,
  FileText,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Employee, DocumentRecord, DocumentCategory, EmployeeRequest, DocumentType } from '../types';
import { api } from '../services/api';
import { DocumentCard } from '../components/DocumentCard';
import { DocumentUploadModal } from '../components/DocumentUploadModal';
import { DocumentPreviewModal } from '../components/DocumentPreviewModal';
import { VerificationBadge } from '../components/VerificationBadge';
import { RequestsAndInstructionsSection } from '../components/RequestsAndInstructionsSection';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { GridPattern } from '../components/reactbits/GridPattern';
import { ScrollReveal } from '../components/reactbits/ScrollReveal';
import { MirageBackdrop } from '../components/reactbits/MirageBackdrop';

export const EmployeeDashboard: React.FC = () => {
  const { user } = useAuth();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [requests, setRequests] = useState<EmployeeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeUploadDoc, setActiveUploadDoc] = useState<DocumentRecord | null>(null);
  const [activePreviewDoc, setActivePreviewDoc] = useState<DocumentRecord | null>(null);

  const loadEmployeeData = async () => {
    try {
      setLoading(true);
      const emp = user?.employeeId
        ? await api.getEmployeeById(user.employeeId)
        : await api.getCurrentEmployee();
      setEmployee(emp);
      const reqs = await api.getEmployeeRequests(emp.id);
      setRequests(reqs);
    } catch (err) {
      console.error('Error loading employee:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployeeData();
  }, [user]);

  const handleUploadSuccess = async (updatedDoc: DocumentRecord) => {
    if (!employee) return;
    const newDocs = employee.documents.map((d) => (d.id === updatedDoc.id ? updatedDoc : d));
    setEmployee({
      ...employee,
      documents: newDocs,
      status: 'IN_PROGRESS',
    });
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <RefreshCw className="w-8 h-8 text-blue-600 dark:text-sky-400 animate-spin" />
          <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
            Loading your onboarding portal...
          </p>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No Employee Record Found</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Please log in with a valid employee profile to view onboarding records.
        </p>
      </div>
    );
  }

  const validatedCount = employee.documents.filter((d) => d.status === 'VALIDATED').length;
  const totalCount = employee.documents.length;
  const progressPercent = totalCount > 0 ? Math.round((validatedCount / totalCount) * 100) : 0;
  const actionRequiredDoc = employee.documents.find((d) => d.status === 'ACTION_REQUIRED');

  const handleTriggerDocumentUpload = (docType: DocumentType) => {
    const doc = employee.documents.find((d) => d.type === docType);
    if (doc) setActiveUploadDoc(doc);
  };

  return (
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <MirageBackdrop />
      {/* Background Grid Pattern from React Bits */}
      <GridPattern className="opacity-20 dark:opacity-25" />

      {/* Employee Profile & Onboarding Header with SpotlightCard (Immediate Load Reveal) */}
      <ScrollReveal immediate direction="up" distance={16} duration={0.65}>
        <SpotlightCard
          spotlightColor="rgba(37, 99, 235, 0.14)"
          className="relative z-10 p-6 sm:p-8 transition-colors border border-zinc-200/90 dark:border-white/[0.08]"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start space-x-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 text-white flex items-center justify-center font-semibold text-2xl shadow-sm shadow-blue-600/20 shrink-0">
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
                  <span className="flex items-center gap-1 font-mono">
                    <User className="w-3.5 h-3.5 text-zinc-400" />
                    {employee.id}
                  </span>
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-zinc-400" />
                    {employee.designation}
                  </span>
                  <span className="flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-zinc-400" />
                    {employee.department}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    Start Date: {employee.joiningDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Verification Status Pill */}
            <div className="flex items-center gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center gap-3">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                </span>
                <div>
                  <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest block font-mono">
                    Onboarding Status
                  </span>
                  <span className="text-xs font-semibold text-zinc-900">
                    Documents Tracked in Portal
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/[0.06] space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-zinc-700 dark:text-zinc-300">
                Onboarding Documents Verification Progress
              </span>
              <span className="text-blue-600 dark:text-blue-400 font-semibold font-mono">
                {validatedCount} of {totalCount} Validated ({progressPercent}%)
              </span>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800/80 rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  progressPercent === 100
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-blue-600 to-sky-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </SpotlightCard>
      </ScrollReveal>

      {/* Critical Action Required Notification */}
      {actionRequiredDoc && (
        <SpotlightCard
          spotlightColor="rgba(244, 63, 94, 0.3)"
          className="relative z-10 bg-rose-50/70 dark:bg-rose-950/40 border-2 border-rose-300 dark:border-rose-900 p-6 shadow-sm flex flex-col sm:flex-row items-start justify-between gap-4"
        >
          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-extrabold text-rose-900 dark:text-rose-200 text-base">
                Action Required on {actionRequiredDoc.title}
              </h3>
              <p className="text-xs text-rose-800 dark:text-rose-300 leading-relaxed max-w-2xl">
                {actionRequiredDoc.actionRequiredMessage ||
                  'The automated verification check flagged a document mismatch or legibility issue with your uploaded file. Please re-upload a compliant document.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveUploadDoc(actionRequiredDoc)}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs shrink-0 flex items-center gap-1.5 transition active:scale-95"
          >
            <Upload className="w-4 h-4" />
            <span>Re-Upload Now</span>
          </button>
        </SpotlightCard>
      )}

      {/* Requests & Instructions Section */}
      <RequestsAndInstructionsSection
        requests={requests}
        onRequestsUpdated={loadEmployeeData}
        onTriggerDocumentUpload={handleTriggerDocumentUpload}
      />

      {/* Required Document Checklist Header */}
      <div className="relative z-10 flex items-center justify-between border-b border-zinc-200 pb-3">
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-blue-600" />
          <h2 className="text-base font-semibold text-zinc-950">
            Required Document Checklist ({employee.documents.length})
          </h2>
        </div>
      </div>

      {/* Document Checklist Grouped by Category */}
      <div className="relative z-10 space-y-8">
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
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider font-mono">
                  {section.title}
                </h3>
                <span className="text-xs text-zinc-500 font-medium">
                  {sectionDocs.filter((d) => d.status === 'VALIDATED' || d.status === 'UPLOADED').length}/{sectionDocs.length} Uploaded
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {sectionDocs.map((doc, idx) => (
                  <ScrollReveal
                    key={doc.id}
                    direction="up"
                    distance={20}
                    duration={0.4}
                    staggerIndex={idx}
                    staggerDelay={0.06}
                  >
                    <DocumentCard
                      document={doc}
                      onUploadClick={(d) => setActiveUploadDoc(d)}
                      onPreviewClick={(d) => setActivePreviewDoc(d)}
                    />
                  </ScrollReveal>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Upload Modal */}
      {activeUploadDoc && (
        <DocumentUploadModal
          document={activeUploadDoc}
          employeeId={employee.id}
          onClose={() => setActiveUploadDoc(null)}
          onUploadSuccess={handleUploadSuccess}
        />
      )}

      {/* Preview Modal (DocumentPreviewModal) */}
      {activePreviewDoc && (
        <DocumentPreviewModal
          document={activePreviewDoc}
          onClose={() => setActivePreviewDoc(null)}
        />
      )}
    </div>
  );
};
