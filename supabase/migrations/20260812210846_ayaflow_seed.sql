/*
# Seed — AyaFlow (tenant Aya Cosméticos)

Cria o tenant "Aya Cosméticos" e popula agentes, produtos, clientes, pedidos e atividade
de demonstração para alimentar o painel. Idempotente: usa ON CONFLICT para não duplicar
o tenant e insere dados apenas se ainda não existirem.

1. Tenants: insere "Aya Cosméticos" (slug: aya-cosmeticos).
2. Agents: 3 agentes (Luna, Nilo, Orion).
3. Products: 4 produtos do catálogo de cosméticos.
4. Customers: 4 clientes.
5. Orders: 4 pedidos com referências a clientes.
6. Activity: 4 eventos do feed.
*/

-- Tenant (idempotente via ON CONFLICT)
INSERT INTO tenants (id, name, slug, plan)
VALUES ('11111111-1111-1111-1111-111111111111', 'Aya Cosméticos', 'aya-cosmeticos', 'scale')
ON CONFLICT (id) DO NOTHING;

-- Agents
INSERT INTO agents (tenant_id, name, role, status, current_task, progress, tone) VALUES
('11111111-1111-1111-1111-111111111111', 'Luna', 'Marketing & conteúdo', 'Produzindo', 'Criando campanha para linha Nutrição Profunda', 72, 'lime'),
('11111111-1111-1111-1111-111111111111', 'Nilo', 'Vendas & CRM', 'Analisando', 'Priorizando 28 leads com alta intenção', 48, 'blue'),
('11111111-1111-1111-1111-111111111111', 'Orion', 'SEO & inteligência', 'Otimizado', '12 páginas ganharam novas oportunidades', 91, 'orange')
ON CONFLICT DO NOTHING;

-- Products
INSERT INTO products (tenant_id, name, category, price, stock_status, units, sales_total, color) VALUES
('11111111-1111-1111-1111-111111111111', 'Shampoo Preparação 5L', 'Preparação', 89.90, 'Em estoque', 486, 24890.00, 'green'),
('11111111-1111-1111-1111-111111111111', 'Linha Hidratação Intensiva', 'Hidratação', 129.00, 'Em estoque', 312, 18430.00, 'blue'),
('11111111-1111-1111-1111-111111111111', 'Óleo de Argan', 'Tratamento', 79.00, 'Estoque baixo', 86, 9680.00, 'gold'),
('11111111-1111-1111-1111-111111111111', 'Ampola Magic Hair', 'Finalização', 39.90, 'Em estoque', 204, 7240.00, 'pink')
ON CONFLICT DO NOTHING;

-- Customers
INSERT INTO customers (tenant_id, name, email, phone, status, lifetime_value, last_order_at) VALUES
('11111111-1111-1111-1111-111111111111', 'Studio Bella', 'contato@studiobella.com', '(11) 98765-4321', 'lead', 12800.00, now() - interval '2 days'),
('11111111-1111-1111-1111-111111111111', 'Salão Aura', 'aura@salaoaura.com', '(21) 99876-5432', 'active', 24300.00, now() - interval '5 days'),
('11111111-1111-1111-1111-111111111111', 'Casa Natural', 'compras@casanatural.com', '(31) 98123-4567', 'active', 8600.00, now() - interval '12 days'),
('11111111-1111-1111-1111-111111111111', 'Espaço Lumi', 'lumi@espacolumi.com', '(41) 99000-1234', 'churned', 5400.00, now() - interval '45 days')
ON CONFLICT DO NOTHING;

-- Orders (reference the customers inserted above via subqueries)
INSERT INTO orders (tenant_id, customer_id, total, status, items_count)
SELECT '11111111-1111-1111-1111-111111111111', c.id, 1290.00, 'paid', 8 FROM customers c WHERE c.name = 'Salão Aura' LIMIT 1;
INSERT INTO orders (tenant_id, customer_id, total, status, items_count)
SELECT '11111111-1111-1111-1111-111111111111', c.id, 680.00, 'paid', 4 FROM customers c WHERE c.name = 'Studio Bella' LIMIT 1;
INSERT INTO orders (tenant_id, customer_id, total, status, items_count)
SELECT '11111111-1111-1111-1111-111111111111', c.id, 320.00, 'pending', 2 FROM customers c WHERE c.name = 'Casa Natural' LIMIT 1;
INSERT INTO orders (tenant_id, customer_id, total, status, items_count)
SELECT '11111111-1111-1111-1111-111111111111', c.id, 89.90, 'paid', 1 FROM customers c WHERE c.name = 'Salão Aura' LIMIT 1;

-- Activity feed
INSERT INTO activity (tenant_id, title, description, tone, icon_key, occurred_at) VALUES
('11111111-1111-1111-1111-111111111111', 'Nova venda recebida', 'Pedido #AY-1048 · Linha Hidratação Intensiva', 'lime', 'ShoppingBag', now() - interval '8 min'),
('11111111-1111-1111-1111-111111111111', 'Conteúdo aprovado', 'Luna publicou 4 peças para Instagram', 'blue', 'FileText', now() - interval '24 min'),
('11111111-1111-1111-1111-111111111111', 'Lead qualificado', 'Studio Bella · potencial de R$ 12.800', 'orange', 'Users', now() - interval '41 min'),
('11111111-1111-1111-1111-111111111111', 'Estoque atualizado', 'Entrada de 1.200 unidades registrada', 'slate', 'Boxes', now() - interval '1 hour')
ON CONFLICT DO NOTHING;
