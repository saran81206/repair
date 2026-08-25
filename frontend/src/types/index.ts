export type Role = 'USER' | 'RECYCLING_AGENT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  avatar_url?: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  storage_path: string;
  created_at: string;
}

export interface Product {
  id: string;
  user_id: string;
  category: string;
  brand?: string;
  model?: string;
  condition: string;
  description?: string;
  images: ProductImage[];
  created_at: string;
}

export interface AIAnalysisResult {
  analysis_id?: string;
  product_id?: string;
  category: string;
  brand: string;
  model: string;
  visible_condition: string;
  possible_issue: string;
  confidence: number;
  recommended_action: 'RECYCLE';
  reason: string;
  predicted_points?: number;
  estimated_complexity?: string;
  additional_information_needed?: string[];
}

export interface Partner {
  id: string;
  owner_id: string;
  type: 'RECYCLING';
  business_name: string;
  description?: string;
  phone?: string;
  email?: string;
  address: string;
  latitude: number;
  longitude: number;
  service_categories?: string[];
  verified: boolean;
  rating: number;
  distance_km?: number;
  created_at: string;
}

export type RequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'VERIFICATION_PENDING'
  | 'VERIFIED';

export interface RequestEvent {
  id: string;
  status: RequestStatus;
  note?: string;
  created_at: string;
}

export interface ServiceRequest {
  id: string;
  user_id: string;
  product_id: string;
  partner_id: string;
  request_type: 'RECYCLE';
  description?: string;
  status: RequestStatus;
  scheduled_at?: string;
  created_at: string;
  product?: Product;
  partner?: Partner;
  events: RequestEvent[];
}

export interface EcoPointsBalance {
  total_points: number;
  earned_points: number;
  redeemed_points: number;
}

export interface EcoTransaction {
  id: string;
  points: number;
  transaction_type: string;
  reason: string;
  created_at: string;
}

export interface Reward {
  id: string;
  name: string;
  description?: string;
  points_required: number;
  image_url?: string;
  active: boolean;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read_at?: string;
  created_at: string;
}

export interface AdminStats {
  total_users: number;
  total_products_analyzed: number;
  total_repairs: number;
  total_recycling: number;
  verified_partners: number;
  eco_points_issued: number;
  completed_requests: number;
}
