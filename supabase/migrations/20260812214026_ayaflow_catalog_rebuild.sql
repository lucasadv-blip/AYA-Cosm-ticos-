/*
# AyaFlow — Full catalog rebuild with size column

## Purpose
Rebuilds the product catalog to match the Aya reference images exactly.
Adds a `size` column for product size/volume display. Clears and reinserts
all 22 products with correct categories, descriptions, sizes, and image mappings.

## Changes
1. ALTER TABLE products: add `size` text column (product size/volume, e.g. "250ml", "5L").
2. DELETE all existing products for the Aya tenant (safe — only demo seed data).
3. INSERT 22 products across 5 categories matching the reference catalog:
   - Linha Nutrição Profunda (4 items)
   - Linha Hidratação Intensiva (4 items)
   - Ampolas & Óleos (3 items)
   - Galões Profissionais 5L (6 items)
   - Outros (5 items: desodorantes, gel fisio, barb'fix, removedor)

## Security
RLS remains enabled. Existing anon SELECT policy covers the public catalog.
No policy changes needed.

## Notes
- image_path maps to the provided local catalog images.
- Prices set to 0.00 (consulte) since no price list was provided.
- Idempotent: safe to re-run (deletes then inserts).
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS size text NOT NULL DEFAULT '';

-- Clear existing Aya products and reinsert the full catalog
DELETE FROM products WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- Linha Nutrição Profunda
INSERT INTO products (tenant_id, name, category, description, size, price, stock_status, units, sales_total, color, image_path) VALUES
('11111111-1111-1111-1111-111111111111', 'Shampoo Nutrição Profunda', 'Tratamento Capilar', 'Óleo de Argan e Queratina · Para todos os tipos de cabelos', '250ml', 0, 'Em estoque', 120, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Condicionador Nutrição Profunda', 'Tratamento Capilar', 'Nutrição intensa com manteigas e proteínas · Para todos os tipos de cabelos', '250ml', 0, 'Em estoque', 120, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Máscara Nutrição Profunda', 'Tratamento Capilar', 'Tratamento profundo reparador · Para todos os tipos de cabelos', '250g', 0, 'Em estoque', 96, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Leave-On Nutrição Profunda', 'Tratamento Capilar', 'Proteção térmica e acabamento sem pesar · Para todos os tipos de cabelos', '120ml', 0, 'Em estoque', 88, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');

-- Linha Hidratação Intensiva
INSERT INTO products (tenant_id, name, category, description, size, price, stock_status, units, sales_total, color, image_path) VALUES
('11111111-1111-1111-1111-111111111111', 'Shampoo Hidratação Intensiva', 'Tratamento Capilar', 'Hidratação profunda com ativos botânicos · Para cabelos ressecados', '250ml', 0, 'Em estoque', 120, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Condicionador Hidratação Intensiva', 'Tratamento Capilar', 'Hidratação e maciez intensa · Para cabelos ressecados', '250ml', 0, 'Em estoque', 120, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Máscara Hidratação Intensiva', 'Tratamento Capilar', 'Reposição hídrica profunda · Para cabelos ressecados', '250g', 0, 'Em estoque', 96, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Leave-On Hidratação Intensiva', 'Tratamento Capilar', 'Hidratação contínua e brilho · Para cabelos ressecados', '120ml', 0, 'Em estoque', 88, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');

-- Ampolas & Óleos
INSERT INTO products (tenant_id, name, category, description, size, price, stock_status, units, sales_total, color, image_path) VALUES
('11111111-1111-1111-1111-111111111111', 'Óleo de Argan', 'Tratamento Capilar', 'Hidratação, antifrizz e proteção térmica', '60ml', 0, 'Em estoque', 86, 0, 'gold', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Ampola Magic Hair - Hidratação', 'Tratamento Capilar', 'Dose concentrada para devolver brilho e hidratação', '13ml', 0, 'Em estoque', 150, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Ampola Magic Hair - Matizante', 'Tratamento Capilar', 'Neutraliza tons amarelados e revitaliza a cor', '13ml', 0, 'Em estoque', 150, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');

-- Galões Profissionais 5L
INSERT INTO products (tenant_id, name, category, description, size, price, stock_status, units, sales_total, color, image_path) VALUES
('11111111-1111-1111-1111-111111111111', 'Condicionador Erva Doce', 'Cabelos', 'Fórmula suave com extrato de erva doce · Para todos os tipos de cabelos', '5L', 0, 'Em estoque', 40, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Condicionador Frutas Vermelhas', 'Cabelos', 'Perfume envolvente e toque sedoso · Para todos os tipos de cabelos', '5L', 0, 'Em estoque', 40, 0, 'pink', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Condicionador Preparação Neutro', 'Cabelos', 'Base neutra para o ritual profissional · Para todos os tipos de cabelos', '5L', 0, 'Em estoque', 40, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Condicionador Argan', 'Cabelos', 'Nutrição e brilho para uso em salão · Para todos os tipos de cabelos', '5L', 0, 'Em estoque', 40, 0, 'gold', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Condicionador Queratina', 'Cabelos', 'Força e reconstrução para cabelos danificados · Para todos os tipos de cabelos', '5L', 0, 'Em estoque', 40, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Shampoo Preparação Neutro', 'Cabelos', 'Limpeza equilibrada para preparação · Para todos os tipos de cabelos', '5L', 0, 'Em estoque', 40, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg');

-- Outros
INSERT INTO products (tenant_id, name, category, description, size, price, stock_status, units, sales_total, color, image_path) VALUES
('11111111-1111-1111-1111-111111111111', 'Desodorante Roll-On Unissex', 'Desodorante', 'Proteção duradoura para todos os dias', '50ml', 0, 'Em estoque', 120, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Desodorante Creme Unissex', 'Desodorante', 'Textura suave e proteção confortável', '55g', 0, 'Em estoque', 120, 0, 'green', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Gel Fisio', 'Fisioterapia', 'Gel para massagem e fisioterapia', '3kg', 0, 'Em estoque', 60, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Barb''Fix Pomada Modeladora', 'Barba & Masculino', 'Efeito teia e fixação intermediária', '120g', 0, 'Em estoque', 80, 0, 'slate', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg'),
('11111111-1111-1111-1111-111111111111', 'Removedor de Esmalte à Base de Acetona', 'Unhas', 'Com hidratante para unhas', '100ml', 0, 'Em estoque', 100, 0, 'blue', '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg');
