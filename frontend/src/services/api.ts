import axios from 'axios';
import { User, Product, ServiceRequest, Partner, EcoPointsBalance, EcoTransaction, Reward, Notification, AdminStats, AIAnalysisResult } from '../types';

const API_BASE = '/api/v1';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const AuthService = {
  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data.data;
  },
  register: async (userData: any) => {
    const res = await api.post('/auth/register', userData);
    return res.data.data;
  },
  getMe: async () => {
    const res = await api.get('/users/me');
    return res.data.data as User;
  }
};

export const ProductService = {
  getProducts: async () => {
    const res = await api.get('/products');
    return res.data.data as Product[];
  },
  getProductById: async (id: string) => {
    const res = await api.get(`/products/${id}`);
    return res.data.data as Product;
  },
  createProduct: async (productData: any) => {
    const res = await api.post('/products', productData);
    return res.data.data as Product;
  },
  uploadImage: async (productId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post(`/products/${productId}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data.data;
  }
};

export const AIService = {
  analyzeProduct: async (file?: File, productId?: string, symptoms?: string, categoryHint?: string) => {
    const formData = new FormData();
    if (file) formData.append('file', file, file.name || 'product.jpg');
    if (productId) formData.append('product_id', productId);
    if (symptoms) formData.append('user_symptoms', symptoms);
    if (categoryHint) formData.append('category_hint', categoryHint);

    const res = await api.post('/analysis', formData, {
      headers: { 'Content-Type': undefined }
    });
    return res.data.data as AIAnalysisResult;
  },
  getRecommendation: async (productId: string) => {
    const res = await api.get(`/recommendations/${productId}`);
    return res.data.data;
  }
};

export const PartnerService = {
  getNearby: async (lat = 28.6139, lng = 77.2090, type = 'ALL') => {
    const res = await api.get(`/partners/nearby?lat=${lat}&lng=${lng}&type=${type}`);
    return res.data.data as Partner[];
  },
  getById: async (id: string) => {
    const res = await api.get(`/partners/${id}`);
    return res.data.data as Partner;
  },
  create: async (partnerData: any) => {
    const res = await api.post('/partners', partnerData);
    return res.data.data as Partner;
  }
};

export const RequestService = {
  create: async (data: { product_id: string; partner_id: string; request_type: string; description?: string; scheduled_at?: string }) => {
    const res = await api.post('/requests', data);
    return res.data.data as ServiceRequest;
  },
  getAll: async () => {
    const res = await api.get('/requests');
    return res.data.data as ServiceRequest[];
  },
  getById: async (id: string) => {
    const res = await api.get(`/requests/${id}`);
    return res.data.data as ServiceRequest;
  },
  updateStatus: async (id: string, status: string, note?: string) => {
    const res = await api.patch(`/requests/${id}/status`, { status, note });
    return res.data.data as ServiceRequest;
  }
};

export const VerificationService = {
  sendCode: async (requestId: string, method = 'OTP') => {
    const res = await api.post(`/verification/send?request_id=${requestId}&method=${method}`);
    return res.data.data;
  },
  confirmCode: async (requestId: string, codeOrToken: string) => {
    const res = await api.post('/verification/confirm', { request_id: requestId, code_or_token: codeOrToken });
    return res.data.data;
  }
};

export const EcoRewardService = {
  getBalance: async () => {
    const res = await api.get('/rewards/balance');
    return res.data.data as EcoPointsBalance;
  },
  getTransactions: async () => {
    const res = await api.get('/rewards/transactions');
    return res.data.data as EcoTransaction[];
  },
  getCatalog: async () => {
    const res = await api.get('/rewards/catalog');
    return res.data.data as Reward[];
  },
  redeem: async (rewardId: string) => {
    const res = await api.post('/rewards/redeem', { reward_id: rewardId });
    return res.data.data;
  }
};

export const NotificationService = {
  getAll: async () => {
    const res = await api.get('/notifications');
    return res.data.data as Notification[];
  },
  markRead: async (id: string) => {
    const res = await api.patch(`/notifications/${id}/read`);
    return res.data.data;
  }
};

export const AdminService = {
  getStats: async () => {
    const res = await api.get('/admin/dashboard');
    return res.data.data as AdminStats;
  },
  getPartners: async () => {
    const res = await api.get('/admin/partners');
    return res.data.data as Partner[];
  },
  toggleVerifyPartner: async (partnerId: string, verified: boolean) => {
    const res = await api.patch(`/admin/partners/${partnerId}?verified=${verified}`);
    return res.data.data;
  },
  getRequests: async () => {
    const res = await api.get('/admin/requests');
    return res.data.data as ServiceRequest[];
  }
};
