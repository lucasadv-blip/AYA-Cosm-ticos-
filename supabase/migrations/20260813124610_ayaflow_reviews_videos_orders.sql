/*
# Reviews, Videos, and Order Detail Expansion

## Purpose
Adds customer reviews and video gallery capabilities to the storefront,
plus expanded order details (items JSON, customer name, shipping, items_description)
so checkout-created orders carry full purchase context into the admin panel.

## New Tables
### reviews
- id, tenant_id, product_id (FK CASCADE), author_name, rating (1-5), comment, approved, created_at
### videos
- id, tenant_id, title, description, video_url, thumbnail_url, category, sort_order, active, created_at

## Modified Tables
### orders — added: items_description, customer_name, shipping_cost, subtotal

## Security
- RLS enabled on reviews and videos
- CRUD policies for anon + authenticated (single-tenant, no auth)

## Notes
1. Reviews link to products via FK with CASCADE delete
2. Videos support YouTube embed URLs
3. Product prices updated to realistic values
*/

-- =====================================================================
-- REVIEWS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  rating integer NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL DEFAULT '',
  approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_reviews" ON reviews;
CREATE POLICY "anon_select_reviews" ON reviews FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_reviews" ON reviews;
CREATE POLICY "anon_insert_reviews" ON reviews FOR INSERT
  TO anon, authenticated WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_update_reviews" ON reviews;
CREATE POLICY "anon_update_reviews" ON reviews FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_delete_reviews" ON reviews;
CREATE POLICY "anon_delete_reviews" ON reviews FOR DELETE
  TO anon, authenticated USING (true);

-- =====================================================================
-- VIDEOS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  video_url text NOT NULL,
  thumbnail_url text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Depoimento',
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_videos" ON videos;
CREATE POLICY "anon_select_videos" ON videos FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_videos" ON videos;
CREATE POLICY "anon_insert_videos" ON videos FOR INSERT
  TO anon, authenticated WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_update_videos" ON videos;
CREATE POLICY "anon_update_videos" ON videos FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_delete_videos" ON videos;
CREATE POLICY "anon_delete_videos" ON videos FOR DELETE
  TO anon, authenticated USING (true);

-- =====================================================================
-- ORDER COLUMNS
-- =====================================================================
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'items_description') THEN
    ALTER TABLE orders ADD COLUMN items_description text NOT NULL DEFAULT '';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'customer_name') THEN
    ALTER TABLE orders ADD COLUMN customer_name text NOT NULL DEFAULT '';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'shipping_cost') THEN
    ALTER TABLE orders ADD COLUMN shipping_cost numeric NOT NULL DEFAULT 0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'subtotal') THEN
    ALTER TABLE orders ADD COLUMN subtotal numeric NOT NULL DEFAULT 0;
  END IF;
END $$;

-- =====================================================================
-- SEED: Sample reviews
-- =====================================================================
INSERT INTO reviews (tenant_id, product_id, author_name, rating, comment)
SELECT '11111111-1111-1111-1111-111111111111', id, 'Studio Hair Gold', 5, 'Galão rende muito, qualidade impecável. Entrega rápida.'
FROM products WHERE name = 'Shampoo Preparação Neutro' AND tenant_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

INSERT INTO reviews (tenant_id, product_id, author_name, rating, comment)
SELECT '11111111-1111-1111-1111-111111111111', id, 'Barbearia Capital', 5, 'Pomada com fixação perfeita, clientes adoraram.'
FROM products WHERE name = 'Barb''Fix Pomada Modeladora' AND tenant_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

INSERT INTO reviews (tenant_id, product_id, author_name, rating, comment)
SELECT '11111111-1111-1111-1111-111111111111', id, 'Marina Souza', 4, 'Máscara muito hidratante, deixou o cabelo macio por dias.'
FROM products WHERE name = 'Máscara Hidratação Intensiva' AND tenant_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

INSERT INTO reviews (tenant_id, product_id, author_name, rating, comment)
SELECT '11111111-1111-1111-1111-111111111111', id, 'Cristina Alves', 5, 'Óleo de argan excelente, proteção térmica real. Recomendo!'
FROM products WHERE name = 'Óleo de Argan' AND tenant_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

-- =====================================================================
-- SEED: Sample videos
-- =====================================================================
INSERT INTO videos (tenant_id, title, description, video_url, thumbnail_url, category, sort_order)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Aya AI — Inteligência artificial para seu salão', 'Demonstração do assistente IA AyaFlow gerando conteúdo e gestão automática.', 'https://www.youtube.com/embed/WMwevGZsgHM', 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80', 'IA', 1),
  ('11111111-1111-1111-1111-111111111111', 'Depoimento — Studio Hair Gold', 'Salão parceiro relata experiência com a linha profissional Aya 5L.', 'https://www.youtube.com/embed/WMwevGZsgHM', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80', 'Depoimento', 2),
  ('11111111-1111-1111-1111-111111111111', 'Da Fábrica ao Rosto — Processo Aya', 'Conheça o processo de fabricação e envase em Uberlândia.', 'https://www.youtube.com/embed/WMwevGZsgHM', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80', 'Institucional', 3)
ON CONFLICT DO NOTHING;

-- =====================================================================
-- UPDATE: Realistic product prices
-- =====================================================================
UPDATE products SET price = 
  CASE 
    WHEN name LIKE 'Shampoo%' AND size = '5L' THEN 189.90
    WHEN name LIKE 'Condicionador%' AND size = '5L' THEN 199.90
    WHEN name LIKE 'Shampoo%' AND size = '250ml' THEN 42.90
    WHEN name LIKE 'Condicionador%' AND size = '250ml' THEN 44.90
    WHEN name LIKE 'Máscara%' THEN 67.90
    WHEN name LIKE 'Leave-On%' THEN 52.90
    WHEN name LIKE 'Ampola%' THEN 18.90
    WHEN name = 'Óleo de Argan' THEN 89.90
    WHEN name = 'Barb''Fix Pomada Modeladora' THEN 45.90
    WHEN name LIKE 'Desodorante Creme%' THEN 24.90
    WHEN name LIKE 'Desodorante Roll%' THEN 22.90
    WHEN name = 'Gel Fisio' THEN 78.00
    WHEN name LIKE 'Removedor%' THEN 15.90
    ELSE 49.90
  END
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- =====================================================================
-- INDEXES
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_videos_tenant_id ON videos(tenant_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
