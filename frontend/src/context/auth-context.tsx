import { createContext, type PropsWithChildren, useContext, useState } from 'react';

type AuthContextValue = {
  token: string | null;
  setToken: (token: string | null) => void;
};
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [token, setAuthToken] = useState<string | null>(
    () => localStorage.getItem('authToken')
  );

  function setToken(token: string | null) {
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }

    setAuthToken(token);
  }

  return (
    <AuthContext.Provider value={{ token, setToken }}>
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