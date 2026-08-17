/*
# AyaFlow — Schema multi-tenant (produtos, pedidos, clientes, agentes, atividade)

## Contexto
Painel SaaS da AyaFlow com múltiplas empresas (multi-tenant). Cada tabela carrega
`tenant_id` para isolamento lógico por empresa. O painel atual não tem tela de login,
então as políticas são permissivas para `anon, authenticated` — o filtro por tenant
acontece no frontend através do tenant selecionado. Quando a autenticação for adicionada,
as políticas devem ser reaproveitadas restringindo a `authenticated` + validação de
membros do tenant.

## Novas tabelas
1. `tenants` — empresas do sistema (multi-tenant).
   - id (uuid, pk), name, slug, plan, created_at.
2. `agents` — agentes de IA do workspace, vinculados a um tenant.
   - id, tenant_id, name, role, status, current_task, progress, tone, created_at.
3. `customers` — clientes (CRM) por tenant.
   - id, tenant_id, name, email, phone, status, lifetime_value, last_order_at, created_at.
4. `products` — catálogo de produtos por tenant.
   - id, tenant_id, name, category, price, stock_status, units, sales_total, color, created_at.
5. `orders` — pedidos por tenant.
   - id, tenant_id, customer_id, total, status, items_count, created_at.
6. `activity` — feed de atividade recente por tenant.
   - id, tenant_id, title, description, tone, icon_key, occurred_at, created_at.

## Segurança (RLS)
- RLS habilitado em todas as tabelas.
- Políticas SELECT/INSERT/UPDATE/DELETE separadas (nunca FOR ALL).
- Como não há login hoje, `TO anon, authenticated` para o app funcionar com a anon key.
- Todas as escritas exigem `tenant_id` preenchido (WITH CHECK (tenant_id IS NOT NULL)).
- Pronto para evoluir para `authenticated` + membership quando a autenticação for adicionada.

## Notas
- `orders.customer_id` referencia `customers(id)` com ON DELETE SET NULL.
- Índices em `tenant_id` em todas as tabelas para performance de filtragem.
- Cores (`color`) armazenadas como texto para o frontend mapear para classes visuais.
*/

-- =========================================================
-- 1. TENANTS
-- =========================================================
CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  plan text NOT NULL DEFAULT 'scale',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_tenants" ON tenants;
CREATE POLICY "anon_select_tenants" ON tenants FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_tenants" ON tenants;
CREATE POLICY "anon_insert_tenents" ON tenants FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_tenants" ON tenants;
CREATE POLICY "anon_update_tenants" ON tenants FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_tenants" ON tenants;
CREATE POLICY "anon_delete_tenants" ON tenants FOR DELETE
  TO anon, authenticated USING (true);

-- =========================================================
-- 2. AGENTS
-- =========================================================
CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  role text NOT NULL,
  status text NOT NULL DEFAULT 'Ativo',
  current_task text NOT NULL DEFAULT '',
  progress integer NOT NULL DEFAULT 0,
  tone text NOT NULL DEFAULT 'lime',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE agents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_agents" ON agents;
CREATE POLICY "anon_select_agents" ON agents FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_agents" ON agents;
CREATE POLICY "anon_insert_agents" ON agents FOR INSERT
  TO anon, authenticated WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_update_agents" ON agents;
CREATE POLICY "anon_update_agents" ON agents FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_delete_agents" ON agents;
CREATE POLICY "anon_delete_agents" ON agents FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_agents_tenant ON agents(tenant_id);

-- =========================================================
-- 3. CUSTOMERS
-- =========================================================
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  phone text,
  status text NOT NULL DEFAULT 'active',
  lifetime_value numeric(12,2) NOT NULL DEFAULT 0,
  last_order_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_customers" ON customers;
CREATE POLICY "anon_select_customers" ON customers FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_customers" ON customers;
CREATE POLICY "anon_insert_customers" ON customers FOR INSERT
  TO anon, authenticated WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_update_customers" ON customers;
CREATE POLICY "anon_update_customers" ON customers FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_delete_customers" ON customers;
CREATE POLICY "anon_delete_customers" ON customers FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_customers_tenant ON customers(tenant_id);

-- =========================================================
-- 4. PRODUCTS
-- =========================================================
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Geral',
  price numeric(12,2) NOT NULL DEFAULT 0,
  stock_status text NOT NULL DEFAULT 'Em estoque',
  units integer NOT NULL DEFAULT 0,
  sales_total numeric(12,2) NOT NULL DEFAULT 0,
  color text NOT NULL DEFAULT 'blue',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_products" ON products;
CREATE POLICY "anon_select_products" ON products FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_products" ON products;
CREATE POLICY "anon_insert_products" ON products FOR INSERT
  TO anon, authenticated WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_update_products" ON products;
CREATE POLICY "anon_update_products" ON products FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_delete_products" ON products;
CREATE POLICY "anon_delete_products" ON products FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_products_tenant ON products(tenant_id);

-- =========================================================
-- 5. ORDERS
-- =========================================================
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  total numeric(12,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  items_count integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_orders" ON orders;
CREATE POLICY "anon_select_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_update_orders" ON orders;
CREATE POLICY "anon_update_orders" ON orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_delete_orders" ON orders;
 CREATE POLICY "anon_delete_orders" ON orders FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_orders_tenant ON orders(tenant_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

-- =========================================================
-- 6. ACTIVITY
-- =========================================================
CREATE TABLE IF NOT EXISTS activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  tone text NOT NULL DEFAULT 'slate',
  icon_key text NOT NULL DEFAULT 'Activity',
  occurred_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE activity ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_activity" ON activity;
CREATE POLICY "anon_select_activity" ON activity FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_activity" ON activity;
CREATE POLICY "anon_insert_activity" ON activity FOR INSERT
  TO anon, authenticated WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_update_activity" ON activity;
CREATE POLICY "anon_update_activity" ON activity FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (tenant_id IS NOT NULL);

DROP POLICY IF EXISTS "anon_delete_activity" ON activity;
CREATE POLICY "anon_delete_activity" ON activity FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_activity_tenant ON activity(tenant_id);
CREATE INDEX IF NOT EXISTS idx_activity_occurred ON activity(occurred_at DESC);
