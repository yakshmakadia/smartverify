import React from 'react';
import {
  X,
  FileText,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { DocumentRecord } from '../types';
import { VerificationBadge } from './VerificationBadge';

interface ModalProps {
  document: DocumentRecord | null;
  onClose: () => void;
}

export const DocumentPreviewModal: React.FC<ModalProps> = ({ document, onClose }) => {
  if (!document) return null;

  const isImage =
    document.mimeType?.startsWith('image/') ||
    /\.(png|jpe?g|gif|webp|bmp)$/i.test(document.fileName || '');
  const isPdf =
    document.mimeType === 'application/pdf' ||
    /\.pdf$/i.test(document.fileName || '');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-blue-50 border border-blue-100 text-blue-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                {document.title}
                <VerificationBadge status={document.status} size="sm" />
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                Category: {document.category} | File: {document.fileName || 'Not uploaded yet'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-200/80 text-slate-500 hover:text-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {document.actionRequiredMessage && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                Action Required
              </div>
              <p className="leading-relaxed">{document.actionRequiredMessage}</p>
            </div>
          )}

          <div className="flex flex-col bg-slate-100 rounded-2xl border border-slate-200/80 p-4">
            <div className="flex items-center justify-between mb-3 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-500" />
                Original Document View
              </span>
              {document.fileSize && (
                <span className="px-2 py-0.5 rounded text-[10px] bg-white border border-slate-200 font-mono text-slate-600">
                  {(document.fileSize / 1024).toFixed(1)} KB
                </span>
              )}
            </div>

            <div className="min-h-[360px] bg-white rounded-xl shadow-inner border border-slate-200 p-4 flex flex-col justify-between">
              {document.s3Url ? (
                <div className="flex-1 flex items-center justify-center">
                  {isImage ? (
                    <img
                      src={document.s3Url}
                      alt={document.fileName || document.title}
                      className="max-h-[480px] w-auto mx-auto rounded-lg object-contain"
                    />
                  ) : isPdf ? (
                    <iframe
                      src={document.s3Url}
                      title={document.fileName || document.title}
                      className="w-full h-[480px] rounded-lg border border-slate-200"
                    />
                  ) : (
                    <div className="text-center py-10 space-y-2">
                      <FileText className="w-12 h-12 text-blue-500 mx-auto" />
                      <p className="text-sm font-semibold text-slate-800">{document.fileName}</p>
                      <p className="text-xs text-slate-500">
                        Preview is not available for this file format. Use &quot;Open Raw File&quot; below to view.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center py-16">
                  <FileText className="w-12 h-12 text-slate-300 mb-2" />
                  <p className="text-sm font-medium text-slate-600">No Document Uploaded Yet</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Upload this document from your checklist to inspect it here.
                  </p>
                </div>
              )}

              <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Status: {document.status}</span>
                {document.s3Url && (
                  <a
                    href={document.s3Url}
                    download={document.fileName || 'document'}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                  >
                    <span>Open / Download File</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
