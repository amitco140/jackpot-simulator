import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSocket } from './SocketContext';

interface StatsContextType {
  stats: Record<string, number>;
}

const StatsContext = createContext<StatsContextType>({ stats: {} });

export const StatsProvider = ({ children }: { children: React.ReactNode }) => {
  const [stats, setStats] = useState<Record<string, number>>({});
  const socket = useSocket();

  useEffect(() => {
    const handleStats = (newStats: Record<string, number>) => {
      setStats(newStats);
    };

    socket.on('online-stats', handleStats);

    return () => {
      socket.off('online-stats', handleStats);
    };
  }, [socket]);

  return (
    <StatsContext.Provider value={{ stats }}>
      {children}
    </StatsContext.Provider>
  );
};

export const useStats = () => useContext(StatsContext);
