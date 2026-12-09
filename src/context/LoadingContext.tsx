import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { loadingBus } from '../services/loadingBus';
import AgroLoader from '../components/common/AgroLoader';

interface LoadingContextType {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const LoadingContext = createContext<LoadingContextType>({
  isLoading: false,
  setIsLoading: () => {},
});

export const LoadingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    return loadingBus.subscribe((loading) => {
      setIsLoading(loading);
    });
  }, []);

  const value = useMemo<LoadingContextType>(
    () => ({ isLoading, setIsLoading }),
    [isLoading]
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}

      {/* Global Glassmorphic AgroLoader Overlay for opt-in blocking requests */}
      <div
        className={`fixed inset-0 z-[9999] flex items-center justify-center bg-white/50 backdrop-blur-xl transition-opacity duration-300 ${
          isLoading ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-live="polite"
        aria-busy={isLoading}
      >
        {/* Subtle Ambient Emerald Glass Reflection in Center */}
        <div className="absolute w-[500px] h-[350px] rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />

        {/* Pure Icons & Magnifier Loading Animation */}
        <div className="relative z-10 flex flex-col items-center justify-center">
          <AgroLoader />
        </div>
      </div>
    </LoadingContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLoading = () => useContext(LoadingContext);
export default LoadingProvider;
