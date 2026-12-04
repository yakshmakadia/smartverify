import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { HRDashboard } from './pages/HRDashboard';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { LoginPage } from './pages/LoginPage';
import { CloudThatLogo } from './components/CloudThatLogo';

const AppContent: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Top Navigation Bar */}
      <Navbar />

      {/* Main Content Area strictly isolated by user role */}
      <main className="flex-1">
        {user.role === 'HR' ? <HRDashboard /> : <EmployeeDashboard />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-xs text-slate-500 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2.5">
            <CloudThatLogo size="sm" showText={true} />
            <span>&bull;</span>
            <span>Employee Onboarding &amp; Verification Platform</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
