/*
# Fix tenants INSERT policy name typo
A política de INSERT em `tenants` foi criada com nome incorreto ("anon_insert_tenents").
Corrigida para "anon_insert_tenants". Sem alterações de comportamento.
*/
DROP POLICY IF EXISTS "anon_insert_tenents" ON tenants;
DROP POLICY IF EXISTS "anon_insert_tenants" ON tenants;
CREATE POLICY "anon_insert_tenants" ON tenants FOR INSERT
  TO anon, authenticated WITH CHECK (true);
