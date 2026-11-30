import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useState } from 'react';
import { getAdminStatus } from '@/services/api';

type AuthContextValue = {
  adminError: string;
  isAdmin: boolean;
  isAdminLoading: boolean;
  refreshAdminStatus: () => Promise<void>;
  token: string | null;
  setToken: (token: string | null) => void;
};
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [token, setAuthToken] = useState<string | null>(
    () => localStorage.getItem('authToken')
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminLoading, setIsAdminLoading] = useState(Boolean(token));
  const [adminError, setAdminError] = useState('');

  const refreshAdminStatus = useCallback(async () => {
    if (!token) {
      setIsAdmin(false);
      setIsAdminLoading(false);
      setAdminError('');
      return;
    }

    setIsAdminLoading(true);
    setAdminError('');
    try {
      setIsAdmin(await getAdminStatus());
    } catch (error) {
      setIsAdmin(false);
      setAdminError(error instanceof Error ? error.message : 'Could not verify administrator access.');
    } finally {
      setIsAdminLoading(false);
    }
  }, [token]);

  useEffect(() => {
    setIsAdmin(false);
    void refreshAdminStatus();
  }, [refreshAdminStatus]);

  function setToken(token: string | null) {
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
      setIsAdmin(false);
      setAdminError('');
    }

    setAuthToken(token);
  }

  return (
    <AuthContext.Provider value={{
      adminError,
      isAdmin,
      isAdminLoading,
      refreshAdminStatus,
      token,
      setToken,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return value;
}
