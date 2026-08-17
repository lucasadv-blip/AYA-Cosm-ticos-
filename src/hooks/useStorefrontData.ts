import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Product, Review, Video, Order } from '@/types';

const FALLBACK_TENANT_ID = '11111111-1111-1111-1111-111111111111';

type StorefrontData = {
  products: Product[];
  reviews: Review[];
  videos: Video[];
  orders: Order[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

export function useStorefrontData(tenantId: string = FALLBACK_TENANT_ID): StorefrontData & {
  submitReview: (review: Omit<Review, 'id' | 'tenant_id' | 'approved' | 'created_at'>) => Promise<{ error: string | null }>;
  submitOrder: (order: {
    customer_name: string;
    items_description: string;
    items_count: number;
    subtotal: number;
    shipping_cost: number;
    total: number;
  }) => Promise<{ error: string | null }>;
  updateProduct: (id: string, updates: Partial<Pick<Product, 'name' | 'description' | 'price' | 'image_path'>>) => Promise<{ error: string | null }>;
} {
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodRes, revRes, vidRes, ordRes] = await Promise.all([
        supabase.from('products').select('*').eq('tenant_id', tenantId).order('category').order('name'),
        supabase.from('reviews').select('*').eq('tenant_id', tenantId).order('created_at', { ascending: false }),
        supabase.from('videos').select('*').eq('tenant_id', tenantId).eq('active', true).order('sort_order'),
        supabase.from('orders').select('*').eq('tenant_id', tenantId).order('created_at', { ascending: false }).limit(50),
      ]);

      if (prodRes.error) throw prodRes.error;
      if (revRes.error) throw revRes.error;
      if (vidRes.error) throw vidRes.error;
      if (ordRes.error) throw ordRes.error;

      setProducts(prodRes.data as Product[]);
      setReviews(revRes.data as Review[]);
      setVideos(vidRes.data as Video[]);
      setOrders(ordRes.data as Order[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const channel = supabase
      .channel('storefront-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products', filter: `tenant_id=eq.${tenantId}` }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `tenant_id=eq.${tenantId}` }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews', filter: `tenant_id=eq.${tenantId}` }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'videos', filter: `tenant_id=eq.${tenantId}` }, () => load())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [tenantId, load]);

  const submitReview = useCallback(async (review: Omit<Review, 'id' | 'tenant_id' | 'approved' | 'created_at'>) => {
    const { error: err } = await supabase.from('reviews').insert({
      ...review,
      tenant_id: tenantId,
      approved: true,
    });
    return { error: err ? (err.message || 'Erro ao enviar avaliação') : null };
  }, [tenantId]);

  const submitOrder = useCallback(async (order: {
    customer_name: string;
    items_description: string;
    items_count: number;
    subtotal: number;
    shipping_cost: number;
    total: number;
  }) => {
    const { error: err } = await supabase.from('orders').insert({
      ...order,
      tenant_id: tenantId,
      status: 'pending',
    });
    return { error: err ? (err.message || 'Erro ao finalizar pedido') : null };
  }, [tenantId]);

  const updateProduct = useCallback(async (id: string, updates: Partial<Pick<Product, 'name' | 'description' | 'price' | 'image_path'>>) => {
    const { error: err } = await supabase.from('products').update(updates).eq('id', id);
    return { error: err ? (err.message || 'Erro ao atualizar produto') : null };
  }, []);

  return { products, reviews, videos, orders, loading, error, refresh: load, submitReview, submitOrder, updateProduct };
}
