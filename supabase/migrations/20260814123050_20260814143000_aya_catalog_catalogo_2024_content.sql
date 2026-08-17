/*
# Atualiza catálogo AYA com conteúdo técnico do Catálogo 2024

1. Objetivo
- Substituir descrições genéricas pelos textos técnicos e benefícios apresentados no catálogo AYA Cosméticos 2024.
- Atualizar os cinco preços enviados pelo responsável da loja.
- Usar imagens locais já extraídas/adicionadas ao projeto.

2. Produtos modificados
- Hidratação Intensiva, Nutrição Profunda, Ampola Magic Hair, Óleo de Argan,
  Barb'Fix, Shampoo Preparação, Removedor de Esmalte, Desodorantes e Gel Fisio.

3. Segurança e integridade
- Nenhuma tabela, coluna ou pedido existente é removido.
- Nenhuma política de acesso é alterada.
- As alterações usam nomes únicos do catálogo AYA para evitar dependência de um identificador de tenant incompatível.

4. Marca
- A logo oficial continua sendo carregada de /images/Logo_AYA_Cosmetico.jpg.
*/

UPDATE products SET price = 11.80, description = 'Tratamento de luxo para cabelos secos e danificados. Fórmula com silicones e óleos especiais que promove hidratação profunda, maciez, vitalidade e brilho aos fios.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg' WHERE name = 'Shampoo Hidratação Intensiva';
UPDATE products SET price = 12.50, description = 'Condicionamento intensivo com agentes hidratantes e vitaminas essenciais. Ajuda a nutrir e revitalizar cabelos secos, deixando os fios macios, sedosos e saudáveis.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg' WHERE name = 'Condicionador Hidratação Intensiva';
UPDATE products SET price = 24.00, description = 'Reposição hídrica profunda para cabelos secos e danificados. Tratamento de hidratação e brilho com silicones e óleos especiais, formulado para restaurar a vitalidade dos fios.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg' WHERE name = 'Máscara Hidratação Intensiva';
UPDATE products SET description = 'Finalizador de hidratação contínua que restaura a vitalidade e o brilho dos fios. Fórmula leve para cabelos ressecados, com acabamento macio e saudável.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(2).jpeg' WHERE name = 'Leave-On Hidratação Intensiva';

UPDATE products SET description = 'Nutrição profunda com blend de óleos e aminoácidos. Fórmula desenvolvida para revitalizar e nutrir profundamente os cabelos, fortalecendo os fios e ajudando a reparar danos.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg' WHERE name = 'Shampoo Nutrição Profunda';
UPDATE products SET description = 'Condicionador nutritivo com blend de óleos e aminoácidos. Deixa os cabelos mais macios, restaurados, brilhantes e com aparência saudável.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg' WHERE name = 'Condicionador Nutrição Profunda';
UPDATE products SET description = 'Máscara de nutrição profunda com blend de óleos e aminoácidos. Fórmula rica em nutrientes para fortalecer os fios, reparar danos e proteger contra futuras agressões.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg' WHERE name = 'Máscara Nutrição Profunda';
UPDATE products SET description = 'Leave-on nutritivo com blend de óleos e aminoácidos. Proporciona nutrição, brilho e proteção sem pesar nos fios.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(3).jpeg' WHERE name = 'Leave-On Nutrição Profunda';

UPDATE products SET description = 'A Ampola Magic Hair foi desenvolvida com uma fórmula especial para hidratar e tratar profundamente os fios, deixando-os mais macios, brilhantes e saudáveis. Com ingredientes cuidadosamente selecionados, é ideal para quem busca um cabelo mais bonito e bem-cuidado.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg' WHERE name = 'Ampola Magic Hair - Hidratação';
UPDATE products SET description = 'A Ampola Matizante Magic Hair foi desenvolvida para hidratar com alta performance, nutrir e reparar os cabelos, reduzindo as imperfeições da fibra capilar e aumentando a resistência dos fios. Também ajuda a matizar, deixando os cabelos loiros e grisalhos mais bonitos.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg' WHERE name = 'Ampola Magic Hair - Matizante';
UPDATE products SET price = 15.45, description = 'Hidratação, antifrizz e proteção térmica. O Óleo de Argan Aya Cosméticos minimiza o frizz, lubrifica os fios e cria uma barreira protetora contra altas temperaturas.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg' WHERE name = 'Óleo de Argan';

UPDATE products SET price = 11.70, description = 'Efeito teia e fixação intermediária para modelar cabelo e barba. Pomada profissional Barb''Fix para acabamento definido e controle dos fios.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg' WHERE name = 'Barb''Fix Pomada Modeladora';
UPDATE products SET description = 'Limpeza profunda e abertura das cutículas para uso profissional. Fórmula de preparação com pH 8,0–9,0, indicada para preparar os fios para tratamentos.', image_path = '/images/catalog/Shampoo_Preparacao_.png' WHERE name = 'Shampoo Preparação Neutro';
UPDATE products SET price = 3.00, description = 'Removedor de esmalte à base de acetona com hidratante para unhas. Remove o esmalte cuidando e hidratando as unhas e cutículas.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg' WHERE name = 'Removedor de Esmalte à Base de Acetona';
UPDATE products SET description = 'Proteção duradoura para todos os dias, com aplicação fácil e sensação de frescor.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg' WHERE name = 'Desodorante Roll-On Unissex';
UPDATE products SET description = 'Proteção eficaz com textura suave e confortável para o uso diário.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg' WHERE name = 'Desodorante Creme Unissex';
UPDATE products SET description = 'Gel Fisio elaborado para procedimentos de ação física, como massagem, equipamentos de fisioterapia e outros procedimentos clínicos.', image_path = '/images/catalog/WhatsApp_Image_2026-08-01_at_10.39.23_(4).jpeg' WHERE name = 'Gel Fisio';
