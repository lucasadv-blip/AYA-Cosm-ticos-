export type Tenant = {
  id: string;
  name: string;
  slug: string;
  plan: string;
  created_at: string;
};

export type Agent = {
  id: string;
  tenant_id: string;
  name: string;
  role: string;
  status: string;
  current_task: string;
  progress: number;
  tone: 'lime' | 'blue' | 'orange';
  created_at: string;
};

export type Customer = {
  id: string;
  tenant_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  lifetime_value: number;
  last_order_at: string | null;
  created_at: string;
};

export type Product = {
  id: string;
  tenant_id: string;
  name: string;
  category: string;
  price: number;
  stock_status: string;
  units: number;
  sales_total: number;
  color: 'green' | 'blue' | 'gold' | 'pink' | 'slate';
  size: string;
  description: string;
  image_path: string;
  featured: boolean;
  created_at: string;
};

export type Order = {
  id: string;
  tenant_id: string;
  customer_id: string | null;
  total: number;
  status: string;
  items_count: number;
  created_at: string;
  items_description: string;
  customer_name: string;
  shipping_cost: number;
  subtotal: number;
};

export type Activity = {
  id: string;
  tenant_id: string;
  title: string;
  description: string;
  tone: 'lime' | 'blue' | 'orange' | 'slate';
  icon_key: string;
  occurred_at: string;
  created_at: string;
};

export type Review = {
  id: string;
  tenant_id: string;
  product_id: string;
  author_name: string;
  rating: number;
  comment: string;
  approved: boolean;
  created_at: string;
};

export type Video = {
  id: string;
  tenant_id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  category: string;
  sort_order: number;
  active: boolean;
  created_at: string;
};
