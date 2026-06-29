/**
 * 认证状态管理
 */
import { create } from 'zustand';
import { User, AccountType } from '../types';

interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
  isLoading: boolean;

  login: (phone: string, password: string) => Promise<boolean>;
  loginWithSms: (phone: string, code: string) => Promise<boolean>;
  loginWithWechat: () => Promise<boolean>;
  logout: () => void;
  updatePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
}

// 模拟用户数据
const mockUsers: Record<string, { password: string; user: User }> = {
  '15543115886': {
    password: '123456',
    user: {
      id: 'user_001',
      name: '冯建勋',
      phone: '15543115886',
      avatar: null,
      accountType: 'agent',
    },
  },
  '13800138000': {
    password: '123456',
    user: {
      id: 'user_002',
      name: '张小明',
      phone: '13800138000',
      avatar: null,
      accountType: 'user',
    },
  },
};

// 从 sessionStorage 恢复登录状态
function loadAuth(): { isLoggedIn: boolean; user: User | null } {
  try {
    const saved = sessionStorage.getItem('auth');
    if (saved) return JSON.parse(saved);
  } catch {}
  return { isLoggedIn: false, user: null };
}

function saveAuth(isLoggedIn: boolean, user: User | null) {
  try {
    sessionStorage.setItem('auth', JSON.stringify({ isLoggedIn, user }));
  } catch {}
}

const initial = loadAuth();

export const useAuthStore = create<AuthState>((set, get) => ({
  isLoggedIn: initial.isLoggedIn,
  user: initial.user,
  isLoading: false,

  login: async (phone: string, password: string): Promise<boolean> => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 800));

    const record = mockUsers[phone];
    if (record && record.password === password) {
      set({ isLoggedIn: true, user: record.user, isLoading: false });
      saveAuth(true, record.user);
      return true;
    }
    const newUser: User = {
      id: `user_${Date.now()}`,
      name: `用户${phone.slice(-4)}`,
      phone,
      avatar: null,
      accountType: 'user',
    };
    set({ isLoggedIn: true, user: newUser, isLoading: false });
    saveAuth(true, newUser);
    return true;
  },

  loginWithSms: async (phone: string, code: string): Promise<boolean> => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (code === '123456' || code.length === 6) {
      const record = mockUsers[phone];
      if (record) {
        set({ isLoggedIn: true, user: record.user, isLoading: false });
        saveAuth(true, record.user);
        return true;
      }
      const newUser: User = {
        id: `user_${Date.now()}`,
        name: `用户${phone.slice(-4)}`,
        phone,
        avatar: null,
        accountType: 'user',
      };
      set({ isLoggedIn: true, user: newUser, isLoading: false });
      saveAuth(true, newUser);
      return true;
    }
    set({ isLoading: false });
    return false;
  },

  loginWithWechat: async (): Promise<boolean> => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const wxUser: User = {
      id: 'user_wx_001',
      name: '微信用户',
      phone: '',
      avatar: null,
      accountType: 'user',
    };
    set({ isLoggedIn: true, user: wxUser, isLoading: false });
    saveAuth(true, wxUser);
    return true;
  },

  logout: () => {
    set({ isLoggedIn: false, user: null });
    saveAuth(false, null);
  },

  updatePassword: async (oldPassword: string, newPassword: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return true;
  },
}));
