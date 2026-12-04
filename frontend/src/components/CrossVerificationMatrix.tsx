import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { CrossCheckResult } from '../types';

interface MatrixProps {
  crossChecks: CrossCheckResult[];
}

export const CrossVerificationMatrix: React.FC<MatrixProps> = ({ crossChecks }) => {
  if (!crossChecks || crossChecks.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center transition-colors">
        <Sparkles className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
        <h4 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">Cross-Verification Pending</h4>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
          Upload required documents to let the AI Verification Engine cross-verify names, dates, credentials, and timelines.
        </p>
      </div>
    );
  }

  const renderStatus = (status: CrossCheckResult['status']) => {
    switch (status) {
      case 'MATCH':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>100% Match</span>
          </span>
        );
      case 'WARNING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Variation</span>
          </span>
        );
      case 'MISMATCH':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 animate-pulse">
            <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Mismatch</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            <span>N/A</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs transition-colors">
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              Cross-Document Consistency Matrix
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Correlated by AI Verification Engine across submitted onboarding documents
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono font-medium text-slate-400">
          {crossChecks.length} Criteria Evaluated
        </span>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {crossChecks.map((item, index) => (
          <div key={index} className="p-5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">{item.field}</h4>
              <div className="flex items-center gap-2">
                {renderStatus(item.status)}
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">{item.details}</p>

            {/* Source documents verified */}
            {item.sources && item.sources.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Verified In:
                </span>
                {item.sources.map((src, sIdx) => (
                  <div
                    key={sIdx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-[11px]"
                  >
                    <span className="font-medium text-slate-700 dark:text-slate-300">{src.docTitle}:</span>
                    <span className="font-semibold text-indigo-700 dark:text-indigo-400 max-w-[180px] truncate">
                      {src.value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
