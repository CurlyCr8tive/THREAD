import { useState } from 'react';

/**
 * Custom hook for persistent state using browser localStorage.
 * Automatically syncs state to localStorage and loads on mount.
 * Supports both direct values and function updaters like useState.
 * 
 * @param key - localStorage key
 * @param initialValue - Initial value if localStorage is empty
 * @returns [value, setValue] - Tuple similar to useState
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  // State to store our value
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      // Get stored value from localStorage
      const item = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
      
      if (item) {
        return JSON.parse(item) as T;
      }
      return initialValue;
    } catch (error) {
      console.error(`Failed to load "${key}" from localStorage:`, error);
      return initialValue;
    }
  });

  // Return wrapped setter that also updates localStorage
  const setValue = (value: T | ((prev: T) => T)) => {
    try {
      // Check if value is a function (similar to useState)
      const valueToStore = typeof value === 'function' 
        ? (value as (prev: T) => T)(storedValue)
        : value;
      
      // Save state
      setStoredValue(valueToStore);
      
      // Save to localStorage
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Failed to save "${key}" to localStorage:`, error);
    }
  };

  return [storedValue, setValue];
}

/**
 * Clear all THREAD-related data from localStorage.
 * Useful for resetting to initial state.
 */
export function clearThreadLocalStorage() {
  const keys = [
    'thread_incidents',
    'thread_entries',
    'thread_candidates',
    'thread_dismissedPairs',
  ];
  
  try {
    if (typeof window !== 'undefined') {
      keys.forEach(key => window.localStorage.removeItem(key));
    }
  } catch (error) {
    console.error('Failed to clear localStorage:', error);
  }
}

/**
 * Export all THREAD data as JSON for backup/debugging.
 */
export function exportThreadData() {
  try {
    if (typeof window === 'undefined') return null;
    
    return {
      incidents: window.localStorage.getItem('thread_incidents'),
      entries: window.localStorage.getItem('thread_entries'),
      candidates: window.localStorage.getItem('thread_candidates'),
      dismissedPairs: window.localStorage.getItem('thread_dismissedPairs'),
      exportedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Failed to export data:', error);
    return null;
  }
}
