import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  RefreshCw,
  XCircle,
  FileQuestion,
  ShieldAlert,
} from 'lucide-react';
import { DocumentStatus, VerificationStatus } from '../types';

interface BadgeProps {
  status: DocumentStatus | VerificationStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const VerificationBadge: React.FC<BadgeProps> = ({ status, size = 'md' }) => {
  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-semibold',
  };

  switch (status) {
    case 'VALIDATED':
    case 'APPROVED':
      return (
        <span
          className={`inline-flex items-center rounded-full font-medium bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 shadow-xs ${sizeClasses[size]}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{status === 'APPROVED' ? 'Approved & Verified' : 'Validated'}</span>
        </span>
      );

    case 'ACTION_REQUIRED':
      return (
        <span
          className={`inline-flex items-center rounded-full font-medium bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 shadow-xs animate-pulse ${sizeClasses[size]}`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          <span>Action Required</span>
        </span>
      );

    case 'PENDING_HR_REVIEW':
      return (
        <span
          className={`inline-flex items-center rounded-full font-medium bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 shadow-xs ${sizeClasses[size]}`}
        >
          <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Pending HR Review</span>
        </span>
      );

    case 'PROCESSING':
      return (
        <span
          className={`inline-flex items-center rounded-full font-medium bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shadow-xs ${sizeClasses[size]}`}
        >
          <RefreshCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-spin" />
          <span>AI Analyzing...</span>
        </span>
      );

    case 'UPLOADED':
    case 'EXTRACTED':
      return (
        <span
          className={`inline-flex items-center rounded-full font-medium bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800 ${sizeClasses[size]}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span>Uploaded</span>
        </span>
      );

    case 'IN_PROGRESS':
      return (
        <span
          className={`inline-flex items-center rounded-full font-medium bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 ${sizeClasses[size]}`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>In Progress</span>
        </span>
      );

    case 'REJECTED':
      return (
        <span
          className={`inline-flex items-center rounded-full font-medium bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-800 ${sizeClasses[size]}`}
        >
          <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          <span>Rejected</span>
        </span>
      );

    case 'PENDING_UPLOAD':
    case 'NOT_STARTED':
    default:
      return (
        <span
          className={`inline-flex items-center rounded-full font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 ${sizeClasses[size]}`}
        >
          <FileQuestion className="w-3.5 h-3.5 text-slate-400" />
          <span>Pending Upload</span>
        </span>
      );
  }
};
