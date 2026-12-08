import React, { useState, useEffect, useContext, createContext } from 'react';

export type User = {
  id: number;
  username: string;
  balance: number;
  role: 'USER' | 'ADMIN';
  approved: boolean;
};

type UserContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  fetchProfile: () => void;
  fetchBalance: () => void;
  loading: boolean;
  isApproved: () => Promise<boolean>;
};

// Create the context
export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
  fetchProfile: () => {},
  fetchBalance: () => {},
  loading: true,
  isApproved: async () => false,
});

// Create a provider component
export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRawData = async () => {
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        return null;
      }
      return data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      setUser(null); // Handle fetch error
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    setLoading(true);
    const data = await fetchRawData();
    if (data) {
      setUser(data);
    }
  };

  const fetchBalance = async () => {
    const data = await fetchRawData();
    if (data) {
      setUser((prev) => (prev ? { ...prev, balance: data.balance } : null));
    }
  };

  const isApproved = async () => {
    const data = await fetchRawData();
    if (data) {
      return data.approved;
    }
    return false;
  };

  useEffect(() => {
    // Fetch user profile when app is loaded

    fetchProfile();
  }, []);

  return (
    <UserContext.Provider
      value={{ user, setUser, fetchProfile, fetchBalance, loading, isApproved }}
    >
      {children}
    </UserContext.Provider>
  );
}

// Custom hook to access the user context
export const useUser = () => useContext(UserContext);
