import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = 'Failed to load financial data. Please try again.',
  onRetry,
}) => {
  return (
    <div className="bg-[#171717] border border-[#EF4444]/30 rounded-xl p-6 text-center flex flex-col items-center justify-center space-y-3">
      <AlertTriangle className="w-8 h-8 text-[#EF4444]" />
      <h4 className="text-base font-bold text-white">Error Occurred</h4>
      <p className="text-xs text-[#808080] max-w-md">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-2">
          <RefreshCw className="w-3.5 h-3.5 mr-2" />
          Retry
        </Button>
      )}
    </div>
  );
};
