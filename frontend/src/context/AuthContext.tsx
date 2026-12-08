import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, getToken, setToken } from '../lib/api';

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: 'STUDENT' | 'CLIENT' | 'ADMIN';
  avatarUrl?: string;
  phone?: string;
  companyName?: string;
  verificationStatus?: string;
}

export interface NotificationItem {
  id: number;
  userId: number;
  type: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
  authModalOpen: boolean;
  authModalMode: 'login' | 'signup';
  authDefaultRole: 'STUDENT' | 'CLIENT';
  openAuthModal: (mode?: 'login' | 'signup', defaultRole?: 'STUDENT' | 'CLIENT') => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: Record<string, string>) => Promise<AuthUser>;
  logout: () => void;
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (id: number) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [authDefaultRole, setAuthDefaultRole] = useState<'STUDENT' | 'CLIENT'>('STUDENT');

  const refreshNotifications = async () => {
    if (!getToken()) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const data = await apiFetch<{ items: NotificationItem[]; unreadCount: number }>('/notifications');
      setNotifications(data.items);
      setUnreadCount(data.unreadCount);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const init = async () => {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const me = await apiFetch<AuthUser>('/auth/me');
        setUser(me);
        await refreshNotifications();
      } catch {
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const openAuthModal = (mode: 'login' | 'signup' = 'login', defaultRole: 'STUDENT' | 'CLIENT' = 'STUDENT') => {
    setAuthModalMode(mode);
    setAuthDefaultRole(defaultRole);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(res.token);
    setUser(res.user);
    setAuthModalOpen(false);
    await refreshNotifications();
    return res.user;
  };

  const register = async (payload: Record<string, string>) => {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(res.token);
    setUser(res.user);
    setAuthModalOpen(false);
    await refreshNotifications();
    return res.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  const markNotificationRead = async (id: number) => {
    await apiFetch(`/notifications/${id}/read`, { method: 'POST' });
    await refreshNotifications();
  };

  const markAllNotificationsRead = async () => {
    await apiFetch('/notifications/read-all', { method: 'POST' });
    await refreshNotifications();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        notifications,
        unreadCount,
        authModalOpen,
        authModalMode,
        authDefaultRole,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        logout,
        refreshNotifications,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
