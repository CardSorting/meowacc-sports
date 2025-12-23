export enum Category {
  HOME = 'Home',
  FASHION = 'Fashion',
  BEAUTY = 'Beauty',
  STATIONERY = 'Stationery'
}

export type ArtifactStatus = 'draft' | 'published' | 'archived';

export interface Product {
  id: string; // slug
  title: string;
  subtitle?: string;
  category?: string;
  status: ArtifactStatus;
  kind: 'artifact' | 'edition' | 'product';

  // Content
  excerpt?: string;
  body_html?: string;
  body_md?: string;

  // Commerce
  is_available: number; // 0 or 1
  shop_url?: string;
  price_cents: number;

  // Ordering
  sort_order: number;
  published_at?: string;
  created_at?: string;
  updated_at?: string;

  // Legacy/Frontend compat (mapped from artifacts)
  name?: string; // alias for title
  price?: number; // alias for price_cents/100
  description?: string; // alias for excerpt
  image?: string; // primary image url

  // Future/Theme props
  color?: string;
  textColor?: string;
  images?: string[];
}

export interface Post {
  slug: string;
  title: string;
  subtitle?: string;
  status: ArtifactStatus;
  excerpt?: string;
  body_html?: string;
  body_md?: string;
  published_at?: string;
  image?: string;
  summary?: string;
  category?: string;
  id?: string; // alias for slug
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}