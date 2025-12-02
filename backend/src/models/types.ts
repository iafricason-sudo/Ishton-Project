export interface User {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  role: 'buyer' | 'host' | 'admin';
  created_at: Date;
  updated_at: Date;
}

export interface Event {
  id: number;
  host_id: number;
  title: string;
  description?: string;
  event_date: Date;
  location: string;
  image_url?: string;
  status: 'draft' | 'published' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export interface TicketType {
  id: number;
  event_id: number;
  name: string;
  description?: string;
  price: number;
  quantity_total: number;
  quantity_sold: number;
  created_at: Date;
  updated_at: Date;
}

export interface Order {
  id: number;
  user_id: number;
  event_id: number;
  total_amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_method?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Ticket {
  id: number;
  order_id: number;
  ticket_type_id: number;
  user_id: number;
  ticket_code: string;
  status: 'valid' | 'used' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export interface AuthRequest extends Express.Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}
