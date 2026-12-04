import React from 'react';
import {
  FileText,
  Upload,
  Eye,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { DocumentRecord } from '../types';
import { VerificationBadge } from './VerificationBadge';
import { SpotlightCard } from './reactbits/SpotlightCard';

interface DocumentCardProps {
  document: DocumentRecord;
  onUploadClick: (document: DocumentRecord) => void;
  onPreviewClick: (document: DocumentRecord) => void;
  isReadOnly?: boolean;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  onUploadClick,
  onPreviewClick,
  isReadOnly = false,
}) => {
  const isPending = document.status === 'PENDING_UPLOAD';
  const isActionRequired = document.status === 'ACTION_REQUIRED';
  const isValidated = document.status === 'VALIDATED';
  const isProcessing = document.status === 'PROCESSING';

  const spotlightColor = isActionRequired
    ? 'rgba(244, 63, 94, 0.20)'
    : isValidated
    ? 'rgba(16, 185, 129, 0.16)'
    : 'rgba(37, 99, 235, 0.14)';

  return (
    <SpotlightCard
      spotlightColor={spotlightColor}
      className={`rounded-2xl border transition-all duration-300 ${
        isActionRequired
          ? 'border-rose-300 dark:border-rose-500/40 ring-1 ring-rose-200 dark:ring-rose-500/20 bg-rose-50/30 dark:bg-rose-950/15'
          : isValidated
          ? 'border-emerald-200/80 dark:border-emerald-500/25 hover:border-emerald-300 dark:hover:border-emerald-500/40'
          : 'border-zinc-200/90 dark:border-white/[0.08] hover:border-blue-300 dark:hover:border-blue-500/40'
      }`}
    >
      <div className="p-5 flex flex-col justify-between h-full">
        <div>
          {/* Card Header */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-start space-x-3">
              <div
                className={`p-2.5 rounded-xl border ${
                  isActionRequired
                    ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400'
                    : isValidated
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400'
                    : 'bg-zinc-100 dark:bg-white/[0.06] border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300'
                }`}
              >
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 font-mono">
                  {document.category.replace('_', ' ')}
                </span>
                <h4 className="font-semibold text-zinc-950 dark:text-white text-sm leading-snug">
                  {document.title}
                </h4>
              </div>
            </div>
            <VerificationBadge status={document.status} size="sm" />
          </div>

          {/* Action Required Banner */}
          {isActionRequired && (
            <div className="my-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-rose-900 dark:text-rose-200">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>Correction Needed</span>
              </div>
              <p className="leading-relaxed text-[11px]">
                {document.actionRequiredMessage ||
                  'The verification check detected a document mismatch. Please upload the correct document format.'}
              </p>
            </div>
          )}

          {/* Validated Extracted Preview */}
          {isValidated && document.extractedData && (
            <div className="my-3 p-3 rounded-xl bg-zinc-50/80 dark:bg-white/[0.04] border border-zinc-100 dark:border-white/[0.06] text-xs space-y-1 text-zinc-600 dark:text-zinc-300">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-400 font-medium">Verified Entity:</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {document.extractedData.fullName || document.extractedData.detectedType}
                </span>
              </div>
              {document.extractedData.idNumber && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400 font-medium">Record ID:</span>
                  <span className="font-mono font-medium text-zinc-700 dark:text-zinc-300">
                    {document.extractedData.idNumber}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-[10px] pt-1 text-emerald-700 dark:text-emerald-400 font-medium">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  AI Verified Document
                </span>
                <span>{document.extractedData.typeMatchScore || 98}% Match</span>
              </div>
            </div>
          )}

          {/* Processing Indicator */}
          {isProcessing && (
            <div className="my-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-800 dark:text-blue-300 flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin" />
              <span className="text-xs font-medium">
                AI scanning and validating document...
              </span>
            </div>
          )}
        </div>

        {/* Card Footer Actions */}
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-white/[0.06] flex items-center justify-between gap-2">
          {document.fileName ? (
            <button
              onClick={() => onPreviewClick(document)}
              className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white flex items-center gap-1.5 transition py-1 px-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
            >
              <Eye className="w-3.5 h-3.5 text-zinc-500" />
              <span>Inspect Document</span>
            </button>
          ) : (
            <span className="text-[11px] text-zinc-400 italic">No document file attached</span>
          )}

          {!isReadOnly && (
            <div>
              {isActionRequired ? (
                <button
                  onClick={() => onUploadClick(document)}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition active:scale-95"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Re-Upload</span>
                </button>
              ) : isPending ? (
                <button
                  onClick={() => onUploadClick(document)}
                  className="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition active:scale-95"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                </button>
              ) : !isProcessing ? (
                <button
                  onClick={() => onUploadClick(document)}
                  className="px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-blue-600 text-zinc-700 hover:text-white border border-zinc-200 hover:border-blue-600 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Re-Upload</span>
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </SpotlightCard>
  );
};
