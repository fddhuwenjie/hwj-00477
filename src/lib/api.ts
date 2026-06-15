import type {
  User, Equipment, Reservation, UsageLog, FaultReport,
  Training, TrainingQualification, MaintenancePlan, MaintenanceRecord
} from '../../shared/types.js';

const BASE_URL = '/api';

interface ApiResp<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

function getToken(): string | null {
  return localStorage.getItem('auth_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const data = await res.json() as ApiResp<T>;
  
  if (!data.success) {
    throw new Error(data.error || '请求失败');
  }
  return data.data as T;
}

export const api = {
  auth: {
    login: (username: string, password: string) =>
      request<{ user: User; token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    logout: () => request<void>('/auth/logout', { method: 'POST' }),
    me: () => request<User>('/auth/me'),
    users: () => request<User[]>('/auth/users'),
  },
  equipment: {
    list: (params?: { category?: string; status?: string; lab_id?: string }) => {
      const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
      return request<Equipment[]>(`/equipment${qs}`);
    },
    get: (id: number) => request<Equipment>(`/equipment/${id}`),
    create: (data: Partial<Equipment>) =>
      request<Equipment>('/equipment', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Equipment>) =>
      request<Equipment>(`/equipment/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id: number) => request<void>(`/equipment/${id}`, { method: 'DELETE' }),
    labs: () => request<any[]>('/equipment/labs/list'),
  },
  reservations: {
    list: (params?: Record<string, any>) => {
      const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
      return request<Reservation[]>(`/reservations${qs}`);
    },
    check: (equipment_id: number, reserve_date: string, time_slot: string) =>
      request<{ available: boolean }>(`/reservations/check?equipment_id=${equipment_id}&reserve_date=${reserve_date}&time_slot=${time_slot}`),
    create: (data: any) =>
      request<Reservation>('/reservations', { method: 'POST', body: JSON.stringify(data) }),
    approve: (id: number) =>
      request<Reservation>(`/reservations/${id}/approve`, { method: 'PUT' }),
    reject: (id: number) =>
      request<void>(`/reservations/${id}/reject`, { method: 'PUT' }),
    cancel: (id: number) =>
      request<void>(`/reservations/${id}/cancel`, { method: 'PUT' }),
  },
  usage: {
    checkin: (data: { equipment_id: number; reservation_id?: number }) =>
      request<UsageLog>('/usage/checkin', { method: 'POST', body: JSON.stringify(data) }),
    checkout: (data: any) =>
      request<UsageLog>('/usage/checkout', { method: 'POST', body: JSON.stringify(data) }),
    logs: () => request<UsageLog[]>('/usage/logs'),
    reportFault: (data: { equipment_id: number; description: string; urgency: string }) =>
      request<FaultReport>('/usage/fault', { method: 'POST', body: JSON.stringify(data) }),
    faults: () => request<FaultReport[]>('/usage/faults'),
    updateFault: (id: number, data: any) =>
      request<FaultReport>(`/usage/faults/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  training: {
    list: (params?: { category?: string }) => {
      const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
      return request<Training[]>(`/trainings${qs}`);
    },
    create: (data: any) =>
      request<Training>('/trainings', { method: 'POST', body: JSON.stringify(data) }),
    get: (id: number) => request<Training>(`/trainings/${id}`),
    take: (id: number, answers: Record<number, string>) =>
      request<{ passed: boolean; correctCount: number; totalCount: number; message: string }>(
        `/trainings/${id}/take`, { method: 'POST', body: JSON.stringify({ answers }) }
      ),
    qualifications: (user_id?: number) => {
      const qs = user_id ? `?user_id=${user_id}` : '';
      return request<TrainingQualification[]>(`/trainings/qualifications/list${qs}`);
    },
  },
  statistics: {
    overview: () => request<any>('/statistics/overview'),
    usageRate: () => request<any[]>('/statistics/usage-rate'),
    popularEquip: () => request<any[]>('/statistics/popular-equip'),
    labFrequency: () => request<any[]>('/statistics/lab-frequency'),
    userRanking: () => request<any[]>('/statistics/user-ranking'),
    faultStats: () => request<any>('/statistics/fault-stats'),
  },
  maintenance: {
    plans: () => request<MaintenancePlan[]>('/maintenance/plans'),
    createPlan: (data: any) =>
      request<MaintenancePlan>('/maintenance/plans', { method: 'POST', body: JSON.stringify(data) }),
    updatePlan: (id: number, data: any) =>
      request<MaintenancePlan>(`/maintenance/plans/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    records: (equipment_id?: number) => {
      const qs = equipment_id ? `?equipment_id=${equipment_id}` : '';
      return request<MaintenanceRecord[]>(`/maintenance/records${qs}`);
    },
    createRecord: (data: any) =>
      request<MaintenanceRecord>('/maintenance/records', { method: 'POST', body: JSON.stringify(data) }),
    lifecycle: (equipmentId: number) => request<any>(`/maintenance/lifecycle/${equipmentId}`),
    dueSoon: (days?: number) => {
      const qs = days ? `?days=${days}` : '';
      return request<MaintenancePlan[]>(`/maintenance/due-soon${qs}`);
    },
  },
};
