export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface LoadingErrorProps {
  isLoading?: boolean;
  isError?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}
