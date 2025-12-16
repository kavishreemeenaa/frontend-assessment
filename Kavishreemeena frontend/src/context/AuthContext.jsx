import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { mockLoginApi, mockRefreshTokenApi } from '../services/mockApi';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('accessToken'));
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('refreshToken'));
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('accessToken'));
  const [isLoading, setIsLoading] = useState(false);
  const [tokenExpiry, setTokenExpiry] = useState(() => {
    const expiry = localStorage.getItem('tokenExpiry');
    return expiry ? parseInt(expiry) : null;
  });
  
  const refreshTimeoutRef = useRef(null);
  const isRefreshingRef = useRef(false);
  const refreshPromiseRef = useRef(null);

  const clearAuth = useCallback(() => {
    setAccessToken(null);
    setRefreshToken(null);
    setIsAuthenticated(false);
    setTokenExpiry(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('tokenExpiry');
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }
  }, []);

  const scheduleTokenRefresh = useCallback((expiresIn) => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }
    
    const refreshTime = (expiresIn - 10) * 1000;
    
    refreshTimeoutRef.current = setTimeout(async () => {
      const currentRefreshToken = localStorage.getItem('refreshToken');
      if (currentRefreshToken) {
        await performTokenRefresh(currentRefreshToken);
      }
    }, refreshTime > 0 ? refreshTime : 0);
  }, []);

  const performTokenRefresh = useCallback(async (currentRefreshToken) => {
    if (isRefreshingRef.current) {
      return refreshPromiseRef.current;
    }
    
    isRefreshingRef.current = true;
    
    refreshPromiseRef.current = (async () => {
      try {
        const response = await mockRefreshTokenApi(currentRefreshToken);
        
        if (response.success) {
          const { accessToken: newAccessToken, expiresIn } = response.data;
          const newExpiry = Date.now() + (expiresIn * 1000);
          
          setAccessToken(newAccessToken);
          setTokenExpiry(newExpiry);
          localStorage.setItem('accessToken', newAccessToken);
          localStorage.setItem('tokenExpiry', newExpiry.toString());
          
          scheduleTokenRefresh(expiresIn);
          
          console.log('Token refreshed successfully at', new Date().toLocaleTimeString());
          return { success: true, accessToken: newAccessToken };
        } else {
          clearAuth();
          return { success: false };
        }
      } catch (error) {
        console.error('Token refresh failed:', error);
        clearAuth();
        return { success: false };
      } finally {
        isRefreshingRef.current = false;
      }
    })();
    
    return refreshPromiseRef.current;
  }, [clearAuth, scheduleTokenRefresh]);

  const login = async (username, password) => {
    setIsLoading(true);
    try {
      const response = await mockLoginApi(username, password);
      
      if (response.success) {
        const { accessToken: token, refreshToken: refresh, expiresIn } = response.data;
        const expiry = Date.now() + (expiresIn * 1000);
        
        setAccessToken(token);
        setRefreshToken(refresh);
        setIsAuthenticated(true);
        setTokenExpiry(expiry);
        
        localStorage.setItem('accessToken', token);
        localStorage.setItem('refreshToken', refresh);
        localStorage.setItem('tokenExpiry', expiry.toString());
        
        scheduleTokenRefresh(expiresIn);
        
        return { success: true };
      } else {
        return { success: false, error: response.error };
      }
    } catch (error) {
      return { success: false, error: 'Login failed. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  const getValidToken = useCallback(async () => {
    const currentExpiry = localStorage.getItem('tokenExpiry');
    const currentToken = localStorage.getItem('accessToken');
    const currentRefreshToken = localStorage.getItem('refreshToken');
    
    if (!currentToken || !currentRefreshToken) {
      return null;
    }
    
    if (currentExpiry && Date.now() >= parseInt(currentExpiry)) {
      console.log('Token expired, refreshing...');
      const result = await performTokenRefresh(currentRefreshToken);
      return result.success ? result.accessToken : null;
    }
    
    return currentToken;
  }, [performTokenRefresh]);

  useEffect(() => {
    const storedExpiry = localStorage.getItem('tokenExpiry');
    const storedRefreshToken = localStorage.getItem('refreshToken');
    
    if (storedExpiry && storedRefreshToken) {
      const expiryTime = parseInt(storedExpiry);
      const remainingTime = Math.floor((expiryTime - Date.now()) / 1000);
      
      if (remainingTime > 10) {
        scheduleTokenRefresh(remainingTime);
      } else if (remainingTime > 0) {
        performTokenRefresh(storedRefreshToken);
      } else {
        performTokenRefresh(storedRefreshToken);
      }
    }
    
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [scheduleTokenRefresh, performTokenRefresh]);

  const value = {
    accessToken,
    refreshToken,
    isAuthenticated,
    isLoading,
    tokenExpiry,
    login,
    logout,
    getValidToken
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
