import React, { useState } from 'react';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  Archive,
  AlertTriangle,
  Calendar,
  Upload,
  ArrowRight,
  Check,
  Inbox,
} from 'lucide-react';
import {
  EmployeeRequest,
  RequestType,
  RequestPriority,
  RequestStatus,
  DocumentType,
} from '../types';
import { api } from '../services/api';

interface RequestsAndInstructionsSectionProps {
  requests: EmployeeRequest[];
  onRequestsUpdated: () => void;
  onTriggerDocumentUpload?: (docType: DocumentType) => void;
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

export const RequestsAndInstructionsSection: React.FC<RequestsAndInstructionsSectionProps> = ({
  requests,
  onRequestsUpdated,
  onTriggerDocumentUpload,
}) => {
  const [filterTab, setFilterTab] = useState<'PENDING' | 'COMPLETED' | 'HISTORICAL' | 'ALL'>('PENDING');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const pendingRequests = requests.filter(
    (r) => r.status === 'PENDING' || r.status === 'IN_PROGRESS'
  );
  const completedRequests = requests.filter((r) => r.status === 'COMPLETED');
  const historicalRequests = requests.filter((r) => r.status === 'HISTORICAL');

  const visibleRequests =
    filterTab === 'PENDING'
      ? pendingRequests
      : filterTab === 'COMPLETED'
      ? completedRequests
      : filterTab === 'HISTORICAL'
      ? historicalRequests
      : requests;

  const handleStatusChange = async (requestId: string, status: RequestStatus) => {
    setUpdatingId(requestId);
    try {
      await api.updateEmployeeRequestStatus(requestId, status);
      onRequestsUpdated();
    } catch (err) {
      console.error('Failed to update request status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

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
            <AlertTriangle className="w-3 h-3" />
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
              Requests &amp; Instructions
            </h2>
            {pendingRequests.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                {pendingRequests.length} Pending
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            HR-assigned onboarding tasks, document re-upload requests, and verification instructions.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white/70 dark:bg-[#0c101d]/80 backdrop-blur-xl rounded-2xl border border-zinc-200/80 dark:border-white/[0.08]">
          {[
            { id: 'PENDING', label: `Pending (${pendingRequests.length})` },
            { id: 'COMPLETED', label: `Completed (${completedRequests.length})` },
            { id: 'HISTORICAL', label: `Historical (${historicalRequests.length})` },
            { id: 'ALL', label: `All (${requests.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id as typeof filterTab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                filterTab === tab.id
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Request Cards or Empty State */}
      {visibleRequests.length === 0 ? (
        <div className="bg-white/85 dark:bg-[#0c101d]/80 backdrop-blur-xl rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] p-10 text-center">
          <Inbox className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            {requests.length === 0
              ? 'No requests assigned'
              : filterTab === 'PENDING'
              ? 'No pending actions'
              : filterTab === 'COMPLETED'
              ? 'No completed requests yet'
              : 'No historical requests'}
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            {requests.length === 0
              ? 'Any onboarding instructions or document requests created by HR will appear here.'
              : 'Switch tabs above to view requests in other states.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleRequests.map((req) => (
            <div
              key={req.id}
              className="bg-white/85 dark:bg-[#0c101d]/80 backdrop-blur-xl rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-3.5 shadow-xs transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 font-semibold text-[11px]">
                    {REQUEST_TYPE_LABELS[req.type]}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold uppercase ${getPriorityBadge(
                      req.priority
                    )}`}
                  >
                    {req.priority}
                  </span>
                </div>
                {getStatusBadge(req.status)}
              </div>

              <div>
                <h3 className="text-sm font-bold text-zinc-950 dark:text-white">{req.title}</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">
                  {req.instructions}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.06] text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-200">
                  <ArrowRight className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>Required Action:</span>
                </div>
                <p className="text-zinc-600 dark:text-zinc-400 pl-5">{req.requiredAction}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-zinc-100 dark:border-white/[0.06] text-[11px]">
                <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400 font-mono">
                  {req.dueDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Due: {req.dueDate}
                    </span>
                  )}
                  <span>From: {req.createdBy}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {req.targetDocumentType &&
                    onTriggerDocumentUpload &&
                    req.status !== 'COMPLETED' &&
                    req.status !== 'HISTORICAL' && (
                      <button
                        onClick={() => onTriggerDocumentUpload(req.targetDocumentType!)}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold inline-flex items-center gap-1.5 transition"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Upload File</span>
                      </button>
                    )}

                  {req.status === 'PENDING' && (
                    <button
                      disabled={updatingId === req.id}
                      onClick={() => handleStatusChange(req.id, 'IN_PROGRESS')}
                      className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.12] text-zinc-800 dark:text-zinc-200 font-semibold transition disabled:opacity-50"
                    >
                      Start Action
                    </button>
                  )}

                  {(req.status === 'PENDING' || req.status === 'IN_PROGRESS') && (
                    <button
                      disabled={updatingId === req.id}
                      onClick={() => handleStatusChange(req.id, 'COMPLETED')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold inline-flex items-center gap-1 transition disabled:opacity-50"
                    >
                      <Check className="w-3 h-3" />
                      <span>Mark Completed</span>
                    </button>
                  )}

                  {req.status === 'COMPLETED' && (
                    <button
                      disabled={updatingId === req.id}
                      onClick={() => handleStatusChange(req.id, 'HISTORICAL')}
                      className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.12] text-zinc-600 dark:text-zinc-300 font-semibold inline-flex items-center gap-1 transition disabled:opacity-50"
                    >
                      <Archive className="w-3 h-3" />
                      <span>Archive</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
