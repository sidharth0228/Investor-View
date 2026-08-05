import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingSkeleton } from '../ui/LoadingSkeleton';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card } from '../ui/Card';

interface ProtectedRouteProps {
  children: React.ReactNode;
  resourceName?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, resourceName = 'portfolio' }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="p-8 space-y-4 max-w-4xl mx-auto">
        <LoadingSkeleton className="h-10 w-48" />
        <LoadingSkeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center space-y-6 bg-[#171717] border border-[#2A2A2A] shadow-2xl">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0A0A0A] border border-[#2A2A2A] text-[#22C55E] mx-auto shadow-inner">
            <Lock className="w-8 h-8 text-[#22C55E]" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white tracking-tight">
              Continue to access your {resourceName}
            </h2>
            <p className="text-xs text-[#808080] leading-relaxed">
              Sign in with Email OTP or Google to view your isolated holdings, monitor price updates, and manage your asset allocations securely.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => navigate('/login')}
              className="w-full py-3 bg-white text-black font-bold text-sm rounded-lg hover:bg-white/90 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-[11px] text-[#666666] border-t border-[#2A2A2A] pt-4">
            <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>End-to-End User Data Isolation</span>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};
