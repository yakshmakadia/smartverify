import React, { useState, useEffect } from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Search,
  Filter,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  Building,
  RefreshCw,
  Eye,
  KeyRound,
  Trash2,
  Copy,
  Check,
  X,
} from 'lucide-react';
import { Employee, HRDashboardMetrics, VerificationStatus } from '../types';
import { api } from '../services/api';
import { VerificationBadge } from '../components/VerificationBadge';
import { EmployeeReviewDetail } from './EmployeeReviewDetail';
import { EmployeeRequestManagement } from '../components/EmployeeRequestManagement';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { CountUp } from '../components/reactbits/CountUp';
import { GridPattern } from '../components/reactbits/GridPattern';
import { ScrollReveal } from '../components/reactbits/ScrollReveal';
import { MirageBackdrop } from '../components/reactbits/MirageBackdrop';
import { motion } from 'framer-motion';

export const HRDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<HRDashboardMetrics | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [credentialsEmployee, setCredentialsEmployee] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteEmployee(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      console.error('Failed to remove employee:', err);
    } finally {
      setDeleting(false);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [m, emps] = await Promise.all([
        api.getHRMetrics(),
        api.getHREmployees(selectedStatus === 'ALL' ? undefined : selectedStatus, searchQuery),
      ]);
      setMetrics(m);
      setEmployees(emps);
    } catch (err) {
      console.error('Error fetching HR dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedStatus, searchQuery]);

  if (selectedEmployeeId) {
    return (
      <EmployeeReviewDetail
        employeeId={selectedEmployeeId}
        onBack={() => {
          setSelectedEmployeeId(null);
          loadData();
        }}
      />
    );
  }

  return (
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <MirageBackdrop />
      {/* Background Grid Pattern from React Bits */}
      <GridPattern className="opacity-20 dark:opacity-25" />

      {/* Dashboard Top Title */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 font-mono uppercase tracking-widest">
              Centralized HR Verification Control Hub
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-semibold text-zinc-950 dark:text-white tracking-[-0.03em] mt-1.5">
            Employee Onboarding &amp;{' '}
            <span className="font-serif italic font-normal text-blue-600 dark:text-sky-300">
              Document Verification
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Real-time pipeline monitoring, automated document verification analysis, and HR approvals.
          </p>
        </div>

        <button
          onClick={loadData}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-white/85 dark:bg-[#0c101d]/80 backdrop-blur-xl border border-zinc-200/80 dark:border-white/[0.08] hover:bg-zinc-50 dark:hover:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 text-xs font-semibold flex items-center gap-2 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* KPI Metrics Row with React Bits SpotlightCards, CountUp & Staggered Immediate Reveal */}
      <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Candidates */}
        <ScrollReveal immediate direction="up" distance={16} duration={0.4} staggerIndex={0} staggerDelay={0.06}>
          <SpotlightCard
            spotlightColor="rgba(37, 99, 235, 0.2)"
            className="p-5 shadow-xs transition-colors h-full"
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Onboarding</span>
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {metrics?.totalEmployees !== undefined ? (
                <CountUp to={metrics.totalEmployees} duration={1.2} />
              ) : (
                '...'
              )}
            </div>
            <span className="text-[11px] text-slate-400 font-medium mt-1 block">Active hires</span>
          </SpotlightCard>
        </ScrollReveal>

        {/* Approved & Verified */}
        <ScrollReveal immediate direction="up" distance={16} duration={0.4} staggerIndex={1} staggerDelay={0.06}>
          <SpotlightCard
            spotlightColor="rgba(16, 185, 129, 0.2)"
            className="p-5 shadow-xs transition-colors h-full"
          >
            <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Approved</span>
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
              {metrics?.approvedCount !== undefined ? (
                <CountUp to={metrics.approvedCount} duration={1.2} />
              ) : (
                '...'
              )}
            </div>
            <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80 font-medium mt-1 block">
              Verification completed
            </span>
          </SpotlightCard>
        </ScrollReveal>

        {/* Pending HR Review */}
        <ScrollReveal immediate direction="up" distance={16} duration={0.4} staggerIndex={2} staggerDelay={0.06}>
          <SpotlightCard
            spotlightColor="rgba(37, 99, 235, 0.2)"
            className="p-5 shadow-xs transition-colors h-full"
          >
            <div className="flex items-center justify-between text-blue-600 dark:text-blue-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Review</span>
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-blue-700 dark:text-blue-400">
              {metrics?.pendingCount !== undefined ? (
                <CountUp to={metrics.pendingCount} duration={1.2} />
              ) : (
                '...'
              )}
            </div>
            <span className="text-[11px] text-blue-600/80 dark:text-blue-400/80 font-medium mt-1 block">
              Awaiting HR decision
            </span>
          </SpotlightCard>
        </ScrollReveal>

        {/* Action Required */}
        <ScrollReveal immediate direction="up" distance={16} duration={0.4} staggerIndex={3} staggerDelay={0.06}>
          <SpotlightCard
            spotlightColor="rgba(244, 63, 94, 0.2)"
            className="p-5 shadow-xs transition-colors h-full"
          >
            <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Action Required</span>
              <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-rose-700 dark:text-rose-400">
              {metrics?.actionRequiredCount !== undefined ? (
                <CountUp to={metrics.actionRequiredCount} duration={1.2} />
              ) : (
                '...'
              )}
            </div>
            <span className="text-[11px] text-rose-600/80 dark:text-rose-400/80 font-medium mt-1 block">
              Discrepancy / Mismatch
            </span>
          </SpotlightCard>
        </ScrollReveal>
      </div>

      {/* Filter and Search Bar */}
      <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white/70 dark:bg-[#0c101d]/80 backdrop-blur-xl rounded-2xl border border-zinc-200/80 dark:border-white/[0.08]">
          {[
            { id: 'ALL', label: 'All Candidates' },
            { id: 'PENDING_HR_REVIEW', label: 'Ready for Review' },
            { id: 'ACTION_REQUIRED', label: 'Action Required' },
            { id: 'APPROVED', label: 'Approved' },
            { id: 'IN_PROGRESS', label: 'In Progress' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedStatus(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition duration-200 ${
                selectedStatus === tab.id
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[280px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidate name, ID, department..."
            className="w-full pl-9 pr-4 py-2.5 bg-white/85 dark:bg-[#0c101d]/80 backdrop-blur-xl rounded-xl border border-zinc-200/80 dark:border-white/[0.08] text-zinc-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
          />
        </div>
      </div>

      {/* Employee Onboarding Table */}
      <div className="relative z-10 bg-white/85 dark:bg-[#0c101d]/80 backdrop-blur-xl rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden transition-colors shadow-xs dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-50/70 dark:bg-white/[0.03] border-b border-zinc-200/80 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider text-[10px] font-mono">
                <th className="py-3.5 px-6">Candidate</th>
                <th className="py-3.5 px-4">Role &amp; Department</th>
                <th className="py-3.5 px-4">Joining Date</th>
                <th className="py-3.5 px-4">Document Status</th>
                <th className="py-3.5 px-4">Onboarding State</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400 italic">
                    {selectedStatus === 'ALL' && !searchQuery
                      ? 'No employees available'
                      : 'No employees available matching current filter criteria.'}
                  </td>
                </tr>
              ) : (
                employees.map((emp, idx) => {
                  const validatedDocs = emp.documents.filter((d) => d.status === 'VALIDATED').length;
                  const totalDocs = emp.documents.length;

                  return (
                    <motion.tr
                      key={emp.id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: false, amount: 0.08 }}
                      transition={{
                        duration: 0.5,
                        delay: Math.min(idx * 0.06, 0.35),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="hover:bg-blue-50/40 dark:hover:bg-blue-500/[0.05] transition cursor-pointer"
                      onClick={() => setSelectedEmployeeId(emp.id)}
                    >
                      {/* Candidate Name & ID */}
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 text-white font-semibold flex items-center justify-center text-sm shadow-xs shrink-0">
                            {emp.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-950 dark:text-white text-sm">{emp.name}</div>
                            <div className="text-[11px] text-zinc-400 font-mono">{emp.id}</div>
                          </div>
                        </div>
                      </td>

                      {/* Role & Dept */}
                      <td className="py-4 px-4">
                        <div className="font-medium text-zinc-800 dark:text-zinc-200">{emp.designation}</div>
                        <div className="text-[11px] text-zinc-400">{emp.department}</div>
                      </td>

                      {/* Joining Date */}
                      <td className="py-4 px-4 font-mono text-zinc-600 dark:text-zinc-300">
                        {emp.joiningDate}
                      </td>

                      {/* Documents Progress */}
                      <td className="py-4 px-4">
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">
                          {validatedDocs}/{totalDocs} Verified
                        </span>
                        <div className="w-24 bg-zinc-100 dark:bg-white/[0.08] rounded-full h-1.5 mt-1.5 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${
                              validatedDocs === totalDocs
                                ? 'bg-emerald-500'
                                : 'bg-gradient-to-r from-blue-600 to-sky-400'
                            }`}
                            style={{ width: `${(validatedDocs / totalDocs) * 100}%` }}
                          />
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-4 px-4">
                        <VerificationBadge status={emp.status} size="sm" />
                      </td>

                      {/* Action */}
                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setCredentialsEmployee(emp);
                            }}
                            title="View Employee ID & Temporary Password"
                            className="px-2.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-amber-500 hover:text-white text-zinc-700 font-semibold text-xs inline-flex items-center gap-1 transition border border-zinc-200/80"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Credentials</span>
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEmployeeId(emp.id);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-blue-600 hover:text-white text-zinc-800 font-semibold text-xs inline-flex items-center gap-1.5 transition border border-zinc-200/80"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Review</span>
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(emp);
                            }}
                            title="Remove Employee"
                            className="p-1.5 rounded-xl bg-zinc-100 hover:bg-rose-600 hover:text-white text-rose-600 transition border border-zinc-200/80"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employee Request Management Section */}
      <EmployeeRequestManagement employees={employees} onDataChanged={loadData} />

      {/* Modal: View Employee Credentials */}
      {credentialsEmployee && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-zinc-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50/70">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500 text-white">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-950 text-sm">Employee Login Credentials</h3>
                  <p className="text-[11px] text-zinc-500">{credentialsEmployee.name}</p>
                </div>
              </div>
              <button
                onClick={() => setCredentialsEmployee(null)}
                className="p-1.5 rounded-xl hover:bg-zinc-200/70 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-xs">
              {[
                { label: 'Employee ID', value: credentialsEmployee.id },
                { label: 'Temporary Email', value: credentialsEmployee.email },
                {
                  label: 'Temporary Password',
                  value: credentialsEmployee.temporaryPassword || 'Not available',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block font-mono">
                      {item.label}
                    </span>
                    <span className="font-mono font-semibold text-zinc-900 break-all">
                      {item.value}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.label, item.value)}
                    className="px-2.5 py-1.5 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    {copiedField === item.label ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>

            <div className="px-6 py-4 border-t border-zinc-200 bg-zinc-50 flex justify-end">
              <button
                onClick={() => setCredentialsEmployee(null)}
                className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirm Remove Employee */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-zinc-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-rose-50/70">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-600 text-white">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-950 text-sm">Remove Employee</h3>
                  <p className="text-[11px] text-rose-700">This action cannot be undone</p>
                </div>
              </div>
              <button
                onClick={() => setDeleteTarget(null)}
                className="p-1.5 rounded-xl hover:bg-rose-100 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 text-xs text-zinc-600 leading-relaxed">
              Are you sure you want to remove{' '}
              <span className="font-bold text-zinc-900">{deleteTarget.name}</span> (
              <span className="font-mono">{deleteTarget.id}</span>) from the system? This will also
              delete their uploaded documents and assigned HR requests.
            </div>

            <div className="px-6 py-4 border-t border-zinc-200 bg-zinc-50 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-zinc-600 hover:bg-zinc-200/70 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold disabled:opacity-50"
              >
                {deleting ? 'Removing...' : 'Remove Employee'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
