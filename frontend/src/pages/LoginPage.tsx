import React, { useState } from 'react';
import {
  ArrowRight,
  Lock,
  Mail,
  UserCheck,
  Building2,
  Briefcase,
  Users,
  ShieldCheck,
  Zap,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CloudThatLogo } from '../components/CloudThatLogo';
import smartverifyLogo from '../assets/smartverify-logo.png';
import cloudthatBuilding from '../assets/cloudthat-building.jpg';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [activePanel, setActivePanel] = useState<'choose' | 'employee' | 'hr'>('choose');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent, role: 'EMPLOYEE' | 'HR') => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError(null);
    try {
      await login(email, password, role);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const resetPanel = () => {
    setActivePanel('choose');
    setEmail('');
    setPassword('');
    setError(null);
  };

  const renderLoginForm = (role: 'EMPLOYEE' | 'HR') => {
    const isHR = role === 'HR';

    return (
      <div className="relative z-10 w-full max-w-md mx-auto bg-white/95 backdrop-blur-md rounded-3xl border border-zinc-200/90 shadow-lg shadow-slate-200/60 p-7 sm:p-8 space-y-5 animate-in fade-in duration-200">
        <button
          onClick={resetPanel}
          className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition flex items-center gap-1"
        >
          ← Choose a different portal
        </button>

        <div className="text-center space-y-1.5">
          <div
            className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center shadow-sm text-white ${
              isHR ? 'bg-violet-600 shadow-violet-600/20' : 'bg-blue-600 shadow-blue-600/20'
            }`}
          >
            {isHR ? <Building2 className="w-6 h-6" /> : <UserCheck className="w-6 h-6" />}
          </div>
          <h3 className="text-xl font-bold tracking-[-0.03em] text-zinc-950">
            {isHR ? 'HR Portal Access' : 'Employee Onboarding Portal'}
          </h3>
          <p className="text-xs text-zinc-500">
            {isHR
              ? 'Review candidate documents, verify details, and manage approvals'
              : 'Upload your required onboarding documents and check status'}
          </p>
        </div>

        <form className="space-y-3.5" onSubmit={(e) => handleSubmit(e, role)}>
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1">
              Work Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isHR ? 'hr@company.com' : 'employee@company.com'}
                className="w-full pl-9 pr-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 px-4 rounded-xl text-white font-semibold text-xs shadow-sm transition active:scale-95 flex items-center justify-center gap-2 ${
              isHR
                ? 'bg-violet-600 hover:bg-violet-500'
                : 'bg-blue-600 hover:bg-blue-500'
            }`}
          >
            <span>{loading ? 'Authenticating...' : isHR ? 'Enter HR Dashboard' : 'Enter Employee Portal'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {!isHR && (
          <p className="text-[11px] text-center text-zinc-500 pt-2 border-t border-zinc-200">
            Sign in using the temporary email address and temporary password assigned by HR.
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-white flex flex-col lg:flex-row relative overflow-hidden">
      {/* Full-Height Left Background Layer: 45% Image + 15% Transparency Blend + 40% Pure White */}
      <div
        className="hidden lg:block absolute inset-y-0 left-0 w-[60%] pointer-events-none select-none z-0"
        style={{
          maskImage: 'linear-gradient(to right, black 0%, black 75%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, black 0%, black 75%, transparent 100%)',
        }}
      >
        <img
          src={cloudthatBuilding}
          alt="CloudThat Building"
          className="w-full h-full object-cover object-center blur-[2px] scale-[1.02]"
        />
        {/* Subtle left-side scrim for white hero text legibility while keeping image clearly visible */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#07142b]/75 via-[#07142b]/35 via-45% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061124]/55 via-transparent to-[#07142b]/35" />
      </div>

      {/* Left Hero Section */}
      <div className="relative w-full lg:w-[58%] min-h-[420px] lg:min-h-screen flex flex-col justify-between p-8 sm:p-12 lg:p-14 text-white overflow-hidden z-10">
        {/* Mobile-only Building Background + Vertical Fade */}
        <div className="lg:hidden absolute inset-0 pointer-events-none select-none">
          <img
            src={cloudthatBuilding}
            alt="CloudThat Building"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#07142b]/90 via-[#0c2348]/75 to-white" />
        </div>

        {/* Top Left Header Branding: Natural CloudThat Logo */}
        <div className="relative z-10 flex items-center">
          <CloudThatLogo size="nav" showText={true} onDark={true} />
        </div>

        {/* Center Hero Branding & Copy */}
        <div className="relative z-10 my-auto py-8 max-w-md space-y-6">
          {/* Prominent SmartVerify Hero Branding */}
          <div className="inline-flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-white/95 p-2 shadow-lg shadow-blue-950/30 flex items-center justify-center shrink-0">
              <img
                src={smartverifyLogo}
                alt="SmartVerify"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold tracking-tight block leading-none">
                <span className="text-[#38bdf8]">Smart</span>
                <span className="text-slate-300">Verify</span>
              </span>
              <span className="text-[11px] font-medium text-sky-200/85 tracking-wider uppercase mt-1 block">
                Onboarding &amp; Verification
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] leading-[1.12] text-white">
              Smarter Onboarding.
              <br />
              Stronger <span className="text-[#38bdf8]">Verification.</span>
            </h1>

            <p className="text-sm sm:text-[15px] text-slate-200/90 leading-relaxed max-w-sm">
              An intelligent platform to onboard employees and verify documents with confidence.
            </p>

            <div className="w-10 h-1 bg-[#38bdf8] rounded-full" />
          </div>
        </div>

        {/* Bottom Feature Strip */}
        <div className="relative z-10 flex flex-wrap items-center gap-5 sm:gap-7 pt-4 text-xs text-slate-200">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#38bdf8] shrink-0" />
            <div className="leading-tight">
              <div className="font-semibold text-white">Secure</div>
              <div className="text-[11px] text-slate-300">Platform</div>
            </div>
          </div>

          <div className="h-6 w-px bg-white/20 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-[#38bdf8] shrink-0" />
            <div className="leading-tight">
              <div className="font-semibold text-white">Automated</div>
              <div className="text-[11px] text-slate-300">Workflows</div>
            </div>
          </div>

          <div className="h-6 w-px bg-white/20 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4 text-[#38bdf8] shrink-0" />
            <div className="leading-tight">
              <div className="font-semibold text-white">Real-time</div>
              <div className="text-[11px] text-slate-300">Insights</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section: Workspace Selector (sits on the pure white 40% area) */}
      <div className="w-full lg:w-[42%] flex-1 flex flex-col justify-center p-6 sm:p-10 lg:p-12 relative z-10">
        {/* Centered Workspace Selector or Login Form */}
        <div className="relative z-10 my-auto py-8 w-full max-w-2xl mx-auto">
          {activePanel === 'choose' ? (
            <div className="space-y-8">
              <div className="text-center space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-slate-900">
                  Select Your Workspace
                </h2>
                <p className="text-sm text-slate-500">
                  Continue to your dedicated portal
                </p>
              </div>

              <div className="flex flex-col gap-4 max-w-md mx-auto">
                {/* Card 1 (Top): HR Administration */}
                <button
                  type="button"
                  onClick={() => setActivePanel('hr')}
                  className="group relative w-full bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-200/90 border-l-4 border-l-violet-600 p-6 text-left shadow-sm hover:shadow-md hover:border-violet-300 transition-all duration-200 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        HR Administration
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Monitor progress and approve documents.
                      </p>
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-violet-600 group-hover:bg-violet-500 text-white flex items-center justify-center shrink-0 shadow-xs transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>

                {/* Card 2 (Bottom): Employee Portal */}
                <button
                  type="button"
                  onClick={() => setActivePanel('employee')}
                  className="group relative w-full bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-200/90 border-l-4 border-l-blue-600 p-6 text-left shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Employee Portal
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Upload documents and track verification status.
                      </p>
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-blue-600 group-hover:bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-xs transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              </div>
            </div>
          ) : activePanel === 'employee' ? (
            renderLoginForm('EMPLOYEE')
          ) : (
            renderLoginForm('HR')
          )}
        </div>
      </div>
    </div>
  );
};
