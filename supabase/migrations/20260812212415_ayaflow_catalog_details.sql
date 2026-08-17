/*
# Aya public catalog details

## Purpose
Expands the existing products table so the public Aya Cosméticos storefront can
show the catalog with real product descriptions and the provided local image assets.

## Modified table
- `products.description` — short product description / active ingredients.
- `products.image_path` — public path for the product visual.
- `products.featured` — controls whether the product appears in the public collection.

## Seeded catalog
Adds the requested Aya catalog lines when a product with the same name does not
already exist for the Aya tenant: TrataCapilar, Cabelos Profissional, Desodorantes
& Cuidados, and Barba & Masculino.

## Security
The existing RLS on `products` remains enabled. The public storefront uses the
existing `anon` SELECT policy for the intentionally public product catalog.

## Notes
1. The supplied image files remain in `public/images` and are referenced by path.
2. The migration is idempotent: columns are added only when missing and each seed
   row is inserted only when its tenant/name pair is absent.
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_path text NOT NULL DEFAULT '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg';
ALTER TABLE products ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT true;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Shampoo Nutrição Profunda 250ml') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Shampoo Nutrição Profunda 250ml', 'Tratacapilar', 'Óleo de Argan, Queratina e ativos nutritivos', 0, 'Em estoque', 120, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Condicionador Nutrição Profunda 250ml') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Condicionador Nutrição Profunda 250ml', 'Tratacapilar', 'Nutrição intensa para fios macios e disciplinados', 0, 'Em estoque', 120, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Máscara Nutrição Profunda 250g') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Máscara Nutrição Profunda 250g', 'Tratacapilar', 'Tratamento profundo com manteigas e proteínas', 0, 'Em estoque', 96, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Leave-On Nutrição Profunda 120ml') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Leave-On Nutrição Profunda 120ml', 'Tratacapilar', 'Proteção térmica e acabamento sem pesar', 0, 'Em estoque', 88, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Ampola Magic Hair Hidratação 13ml') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Ampola Magic Hair Hidratação 13ml', 'Tratacapilar', 'Dose concentrada para devolver brilho e hidratação', 0, 'Em estoque', 150, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Ampola Magic Hair Matizante 13ml') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Ampola Magic Hair Matizante 13ml', 'Tratacapilar', 'Neutraliza tons e revitaliza a cor dos fios', 0, 'Em estoque', 150, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Óleo de Argan 60ml') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Óleo de Argan 60ml', 'Tratamento capilar', 'Hidratação, antifrizz e proteção térmica', 0, 'Em estoque', 86, 0, 'gold', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Condicionador Erva Doce 5L') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Condicionador Erva Doce 5L', 'Cabelos profissional', 'Fórmula suave com extrato de erva doce', 0, 'Em estoque', 40, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Condicionador Frutas Vermelhas 5L') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Condicionador Frutas Vermelhas 5L', 'Cabelos profissional', 'Perfume envolvente e toque sedoso', 0, 'Em estoque', 40, 0, 'pink', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Condicionador Preparação Neutro 5L') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Condicionador Preparação Neutro 5L', 'Cabelos profissional', 'Base neutra para o ritual profissional', 0, 'Em estoque', 40, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Condicionador Argan 5L') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Condicionador Argan 5L', 'Cabelos profissional', 'Nutrição e brilho para uso em salão', 0, 'Em estoque', 40, 0, 'gold', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Condicionador Queratina 5L') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Condicionador Queratina 5L', 'Cabelos profissional', 'Força e reconstrução para cabelos danificados', 0, 'Em estoque', 40, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Shampoo Preparação Neutro 5L') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Shampoo Preparação Neutro 5L', 'Cabelos profissional', 'Limpeza equilibrada para preparação', 0, 'Em estoque', 40, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Desodorante Roll-On Unissex 50ml') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Desodorante Roll-On Unissex 50ml', 'Desodorante', 'Proteção duradoura para todos os dias', 0, 'Em estoque', 120, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Desodorante Creme Unissex 55g') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Desodorante Creme Unissex 55g', 'Desodorante', 'Textura suave e proteção confortável', 0, 'Em estoque', 120, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Gel Fisio 3kg') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Gel Fisio 3kg', 'Fisioterapia & massagem', 'Gel para massagem e fisioterapia', 0, 'Em estoque', 60, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Barb’Fix Pomada Modeladora 120g') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Barb’Fix Pomada Modeladora 120g', 'Barba & masculino', 'Efeito teia e fixação intermediária', 0, 'Em estoque', 80, 0, 'slate', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND name = 'Removedor de Esmalte à Base de Acetona 100ml') THEN
    INSERT INTO products (tenant_id, name, category, description, price, stock_status, units, sales_total, color, image_path) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Removedor de Esmalte à Base de Acetona 100ml', 'Unhas & mãos', 'Com hidratante para unhas', 0, 'Em estoque', 100, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
  END IF;
END $$;
