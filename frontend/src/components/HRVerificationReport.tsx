import React from 'react';
import {
  Sparkles,
  Download,
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import { Employee } from '../types';
import { CrossVerificationMatrix } from './CrossVerificationMatrix';
import { exportVerificationReportPdf } from '../utils/reportExporter';

interface ReportProps {
  employee: Employee;
  onRefreshCrossVerification?: () => void;
  isTriggering?: boolean;
}

export const HRVerificationReport: React.FC<ReportProps> = ({
  employee,
  onRefreshCrossVerification,
  isTriggering = false,
}) => {
  const summary = employee.verificationSummary;

  return (
    <div className="space-y-6">
      {/* Executive Summary Card */}
      <div className="bg-white/85 dark:bg-[#0c101d]/80 backdrop-blur-xl rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] p-6 md:p-8 shadow-xs dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-100 dark:border-white/[0.08]">
          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 text-white shadow-md shadow-blue-600/20">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-sky-400 font-mono">
                AI Verification &amp; Risk Synthesis
              </span>
              <h3 className="text-xl font-semibold text-zinc-950 dark:text-white tracking-[-0.02em]">
                Automated Verification Report
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Multi-document correlation, timeline verification &amp; anomaly detection
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => exportVerificationReportPdf(employee)}
              className="px-4 py-2.5 bg-zinc-900 dark:bg-blue-600 hover:bg-zinc-800 dark:hover:bg-blue-500 text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-2 transition active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF Report</span>
            </button>
          </div>
        </div>

        {/* AI Synthesis Paragraph */}
        <div className="mt-6 p-5 rounded-2xl bg-blue-50/50 dark:bg-blue-500/[0.08] border border-blue-200/70 dark:border-blue-500/20">
          <div className="flex items-center space-x-2 text-xs font-semibold text-blue-900 dark:text-sky-300 mb-2">
            <FileCheck2 className="w-4 h-4 text-blue-600 dark:text-sky-400" />
            <span>AI Verification Summary</span>
          </div>
          <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {summary?.aiSummary ||
              `Awaiting full multi-document upload. Currently ${
                employee.documents.filter((d) => d.status === 'VALIDATED').length
              } of ${employee.documents.length} documents have been extracted.`}
          </p>
        </div>

        {/* Discrepancies Alert (if any) */}
        {summary?.discrepancies && summary.discrepancies.length > 0 && (
          <div className="mt-6 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              Identified Discrepancies ({summary.discrepancies.length})
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {summary.discrepancies.map((disc) => (
                <div
                  key={disc.id}
                  className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-900 dark:text-rose-200 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-950 dark:text-rose-100 text-xs">{disc.title}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200">
                      {disc.severity} Priority
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-800/90 dark:text-rose-300 leading-relaxed">
                    {disc.description}
                  </p>
                  <div className="pt-1 border-t border-rose-200/60 dark:border-rose-900/60 text-[10px] text-rose-900 dark:text-rose-300 font-medium">
                    <span className="font-bold">Recommendation: </span>
                    {disc.recommendedAction}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cross-Verification Matrix */}
      <CrossVerificationMatrix crossChecks={summary?.crossChecks || []} />
    </div>
  );
};
