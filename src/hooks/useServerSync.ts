/**
 * useServerSync Hook
 * Handles synchronization of data with Supabase while maintaining local state
 * Provides optimistic updates, error handling, and retry mechanism
 */

import { useState, useCallback } from "react";
import type { ApiResponse } from "../lib/types";

export interface UseServerSyncState<T> {
  isLoading: boolean;
  error: string | null;
  data: T | null;
}

interface UseServerSyncOptions {
  onSuccess?: () => void;
  onError?: (error: string) => void;
  retryCount?: number;
}

/**
 * Generic hook for handling server sync operations
 * Manages loading state, error handling, and retries
 *
 * Usage:
 * const { isLoading, error, execute } = useServerSync();
 * const handleSave = async () => {
 *   await execute(() => api.createEntry(...));
 * };
 */
export function useServerSync<T>(options: UseServerSyncOptions = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<T | null>(null);
  const { onSuccess, onError, retryCount = 3 } = options;

  const execute = useCallback(
    async (
      operation: () => Promise<ApiResponse<T>>,
      retries = 0
    ): Promise<T | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await operation();

        if (response.error) {
          const errorMsg = response.error.message || "Operation failed";
          setError(errorMsg);
          onError?.(errorMsg);

          // Retry on network errors
          if (
            retries < retryCount &&
            (response.error.code === "NETWORK_ERROR" ||
              response.error.code === "TIMEOUT")
          ) {
            // Wait before retry with exponential backoff
            await new Promise((resolve) =>
              setTimeout(resolve, Math.pow(2, retries) * 1000)
            );
            return execute(operation, retries + 1);
          }

          return null;
        }

        setData(response.data);
        onSuccess?.();
        return response.data;
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Unknown error occurred";
        setError(errorMsg);
        onError?.(errorMsg);

        // Retry on network errors
        if (retries < retryCount) {
          await new Promise((resolve) =>
            setTimeout(resolve, Math.pow(2, retries) * 1000)
          );
          return execute(operation, retries + 1);
        }

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [retryCount, onSuccess, onError]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setData(null);
  }, []);

  return {
    isLoading,
    error,
    data,
    execute,
    clearError,
    reset,
  };
}
