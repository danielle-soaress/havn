insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
  extensions.crypt('havn-local-only', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', '{}', now(), now(), '', '', '', ''
from (values
  ('a0000000-0000-4000-8000-000000000001'::uuid, 'marina@havn.test'),
  ('a0000000-0000-4000-8000-000000000002'::uuid, 'rafael@havn.test'),
  ('a0000000-0000-4000-8000-000000000003'::uuid, 'julia@havn.test'),
  ('a0000000-0000-4000-8000-000000000004'::uuid, 'onibus-2041-dianteira@havn.test'),
  ('a0000000-0000-4000-8000-000000000005'::uuid, 'onibus-2041-traseira@havn.test')
) as people (id, email);

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select
  id::text, id, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users;

insert into public.organizations (id, name, status) values
  ('b0000000-0000-4000-8000-000000000001', 'Viação Horizonte', 'approved');

update public.organization_settings
set display_labels = '{"firstUnit": "Garagem", "secondUnit": "Linha", "vehicle": "Ônibus", "fixedSite": "Terminal", "remote": "Remoto"}'
where org_id = 'b0000000-0000-4000-8000-000000000001';

insert into public.profiles (id, full_name) values
  ('a0000000-0000-4000-8000-000000000001', 'Marina Costa'),
  ('a0000000-0000-4000-8000-000000000002', 'Rafael Lima'),
  ('a0000000-0000-4000-8000-000000000003', 'Júlia Andrade');

insert into public.units (id, org_id, parent_id, name, kind) values
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', null, 'Garagem Norte', 'Garagem'),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', null, 'Terminais', null);

insert into public.units (id, org_id, parent_id, name, kind) values
  ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001', 'Linha 0.110', 'Linha'),
  ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001', 'Linha 0.204', 'Linha');

insert into public.memberships (org_id, unit_id, user_id, role) values
  ('b0000000-0000-4000-8000-000000000001', null, 'a0000000-0000-4000-8000-000000000001', 'admin'),
  ('b0000000-0000-4000-8000-000000000001', null, 'a0000000-0000-4000-8000-000000000002', 'operator'),
  ('b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000003', 'operator');

insert into public.locations (id, org_id, unit_id, name, location_type, address) values
  ('d0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000003', 'Ônibus 2041', 'vehicle', null),
  ('d0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000004', 'Ônibus 3012', 'vehicle', null),
  ('d0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000002', 'Terminal Central', 'fixed_site', 'Av. Central, 1200 · Centro'),
  ('d0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000003', 'Ônibus 2056', 'vehicle', null),
  ('d0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000003', 'Ônibus 2078', 'vehicle', null),
  ('d0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000001', null, 'Teste remoto', 'remote', null);

insert into public.points (id, org_id, location_id, name) values
  ('e0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 'Câmera dianteira'),
  ('e0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 'Câmera traseira'),
  ('e0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000005', 'Câmera dianteira'),
  ('e0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000005', 'Câmera traseira'),
  ('e0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000006', 'Câmera dianteira'),
  ('e0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000006', 'Câmera traseira'),
  ('e0000000-0000-4000-8000-000000000007', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000002', 'Câmera dianteira'),
  ('e0000000-0000-4000-8000-000000000008', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000002', 'Câmera traseira'),
  ('e0000000-0000-4000-8000-000000000009', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000003', 'Câmera da plataforma 1'),
  ('e0000000-0000-4000-8000-000000000010', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000003', 'Câmera da plataforma 2'),
  ('e0000000-0000-4000-8000-000000000011', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000003', 'Câmera da plataforma 3'),
  ('e0000000-0000-4000-8000-000000000012', 'b0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000004', 'Notebook da Marina');

update public.points set node_type = 'web', auth_user_id = 'a0000000-0000-4000-8000-000000000004' where id = 'e0000000-0000-4000-8000-000000000001';
update public.points set node_type = 'web', auth_user_id = 'a0000000-0000-4000-8000-000000000005' where id = 'e0000000-0000-4000-8000-000000000002';

insert into private.admin_pins (user_id, pin_hash) values
  ('a0000000-0000-4000-8000-000000000001', extensions.crypt('274913', extensions.gen_salt('bf')));
