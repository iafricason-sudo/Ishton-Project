export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'buyer' | 'host' | 'admin';
}

export interface Event {
  id: number;
  host_id: number;
  host_name?: string;
  title: string;
  description?: string;
  event_date: string;
  location: string;
  image_url?: string;
  status: 'draft' | 'published' | 'cancelled';
  ticket_types?: TicketType[];
  total_orders?: number;
  total_revenue?: number;
}

export interface TicketType {
  id: number;
  event_id: number;
  name: string;
  description?: string;
  price: number;
  quantity_total: number;
  quantity_sold: number;
}

export interface Order {
  id: number;
  user_id: number;
  event_id: number;
  event_title?: string;
  event_date?: string;
  location?: string;
  total_amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_method?: string;
  tickets?: Ticket[];
  created_at: string;
}

export interface Ticket {
  id: number;
  order_id: number;
  ticket_type_id: number;
  ticket_type_name?: string;
  user_id: number;
  ticket_code: string;
  status: 'valid' | 'used' | 'cancelled';
  price?: number;
  event_title?: string;
  event_date?: string;
  location?: string;
  image_url?: string;
}

export interface TicketItem {
  ticket_type_id: number;
  quantity: number;
}
