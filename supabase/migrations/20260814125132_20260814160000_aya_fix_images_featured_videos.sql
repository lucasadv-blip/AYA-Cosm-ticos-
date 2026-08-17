-- Update 5L products to use local catalog images instead of external Pexels URLs
UPDATE products SET image_path = '/images/catalog/Shampoo_Preparacao_.png' WHERE name = 'Condicionador Preparação Neutro' AND size = '5L';
UPDATE products SET image_path = '/images/catalog/Shampoo_Fresh_Mint_.png' WHERE name IN ('Condicionador Argan','Condicionador Erva Doce','Condicionador Frutas Vermelhas','Condicionador Queratina') AND size = '5L';

-- Mark key retail products as featured for the homepage highlight section
UPDATE products SET featured = true WHERE name IN (
  'Shampoo Hidratação Intensiva',
  'Condicionador Hidratação Intensiva',
  'Máscara Hidratação Intensiva',
  'Óleo de Argan',
  'Barb''Fix Pomada Modeladora',
  'Ampola Magic Hair - Hidratação',
  'Removedor de Esmalte à Base de Acetona',
  'Shampoo Nutrição Profunda'
);

-- Add a seed institutional video if none exists in that category
INSERT INTO videos (tenant_id, title, description, video_url, thumbnail_url, category, sort_order)
SELECT '11111111-1111-1111-1111-111111111111', 'AYA Cosméticos — Nossa História', 'Conheça a jornada da AYA Cosméticos, da fábrica em Uberlândia aos salões e lares de todo o Brasil.', 'https://www.youtube.com/embed/WMwevGZsgHM', '/images/institutional/WhatsApp_Image_2026-08-01_at_10.39.23_(5).jpeg', 'Institucional', 10
WHERE NOT EXISTS (
  SELECT 1 FROM videos WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND category = 'Institucional'
);
