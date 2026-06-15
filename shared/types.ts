export type UserRole = 'student' | 'tutor' | 'admin';
export type EquipmentStatus = 'normal' | 'repairing' | 'scrapped';
export type EquipmentCategory = 'analyzer' | 'optical' | 'electronic' | 'chemical' | 'computing';
export type TimeSlot = 'morning' | 'afternoon' | 'evening';
export type ReservationStatus = 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
export type Urgency = 'low' | 'medium' | 'high' | 'critical';
export type FaultStatus = 'reported' | 'processing' | 'resolved';
export type MaintenanceFrequency = 'monthly' | 'quarterly' | 'yearly';

export interface User {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  email?: string;
  phone?: string;
}

export interface Lab {
  id: number;
  name: string;
  location: string;
  description?: string;
}

export interface Equipment {
  id: number;
  name: string;
  model: string;
  lab_id: number;
  manager_id: number;
  status: EquipmentStatus;
  purchase_no?: string;
  unit_price?: number;
  purchase_date?: string;
  category: EquipmentCategory;
  photo_url?: string;
  precautions?: string;
  lab_name?: string;
  manager_name?: string;
}

export interface Reservation {
  id: number;
  equipment_id: number;
  student_id: number;
  tutor_id: number;
  reserve_date: string;
  time_slot: TimeSlot;
  purpose: string;
  status: ReservationStatus;
  created_at: string;
  approved_at?: string;
  equipment_name?: string;
  student_name?: string;
  tutor_name?: string;
}

export interface UsageLog {
  id: number;
  reservation_id?: number;
  equipment_id: number;
  user_id: number;
  checkin_time: string;
  checkout_time?: string;
  experiment_content?: string;
  equipment_status?: string;
  has_anomaly: boolean;
  sample_count?: number;
  equipment_name?: string;
  user_name?: string;
}

export interface FaultReport {
  id: number;
  equipment_id: number;
  reporter_id: number;
  description: string;
  urgency: Urgency;
  status: FaultStatus;
  created_at: string;
  resolved_at?: string;
  resolution?: string;
  equipment_name?: string;
  reporter_name?: string;
}

export interface Training {
  id: number;
  name: string;
  content: string;
  category: EquipmentCategory;
  created_at: string;
  questions?: TrainingQuestion[];
}

export interface TrainingQuestion {
  id: number;
  training_id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
}

export interface TrainingQualification {
  id: number;
  user_id: number;
  training_id: number;
  category: EquipmentCategory;
  passed_date: string;
  expiry_date: string;
  is_valid: boolean;
  training_name?: string;
}

export interface MaintenancePlan {
  id: number;
  equipment_id: number;
  frequency: MaintenanceFrequency;
  content: string;
  next_due_date: string;
  is_active: boolean;
  equipment_name?: string;
}

export interface MaintenanceRecord {
  id: number;
  equipment_id: number;
  plan_id?: number;
  maintainer_id?: number;
  maintenance_date: string;
  content: string;
  replaced_parts?: string;
  cost?: number;
  equipment_name?: string;
  maintainer_name?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
