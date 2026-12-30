alter table private.admin_pins
  add column last_attempt uuid,
  add column last_attempt_was_right boolean,
  add column last_attempt_at timestamptz;

create function public.enter_pin(pin text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_attempts constant int := 5;
  attempt constant uuid := gen_random_uuid();
  own_pin private.admin_pins;
  is_locked boolean;
  is_right boolean;
  is_last_chance boolean;
begin
  perform private.own_organization();

  select * into own_pin from private.admin_pins where user_id = (select auth.uid()) for update;

  is_locked := coalesce(own_pin.locked_until > now(), false);
  is_right := own_pin.pin_hash = extensions.crypt(coalesce(enter_pin.pin, ''), own_pin.pin_hash);
  is_last_chance := own_pin.wrong_attempts + 1 >= max_attempts;

  update private.admin_pins p
  set last_attempt = attempt,
      last_attempt_was_right = is_right and not is_locked,
      last_attempt_at = now(),
      wrong_attempts = case
        when is_locked then p.wrong_attempts
        when is_right or is_last_chance then 0
        else p.wrong_attempts + 1
      end,
      locked_until = case
        when is_locked then p.locked_until
        when is_last_chance and not is_right then now() + interval '15 minutes'
      end
  where p.user_id = own_pin.user_id;

  return attempt;
end;
$$;

create function private.answer_to_pin(pin_attempt uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  own_pin private.admin_pins;
begin
  select * into own_pin from private.admin_pins where user_id = (select auth.uid()) for update;

  if own_pin.user_id is null then
    return 'missing';
  end if;
  if own_pin.locked_until > now() then
    return 'locked';
  end if;
  if own_pin.last_attempt = pin_attempt
    and own_pin.last_attempt_was_right
    and own_pin.last_attempt_at > now() - interval '1 minute'
  then
    update private.admin_pins set last_attempt = null where user_id = own_pin.user_id;
    return 'correct';
  end if;

  return 'wrong';
end;
$$;

drop function public.create_credentials(text, uuid[]);
drop function private.check_pin(text);

create function public.create_credentials(pin_attempt uuid, point_ids uuid[])
returns table (pin_answer text, point_id uuid, credential text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  own_org_id uuid := private.own_organization();
  answer text := private.answer_to_pin(pin_attempt);
  wanted_ids uuid[] := array(select distinct unnest(point_ids) order by 1);
begin
  if answer <> 'correct' then
    return query select answer, null::uuid, null::text;
    return;
  end if;

  if cardinality(wanted_ids) not between 1 and 20 then
    raise exception 'create from 1 to 20 credentials at a time' using errcode = 'PT422';
  end if;
  if (select count(*) from public.points p where p.id = any (wanted_ids) and p.org_id = own_org_id)
    <> cardinality(wanted_ids)
  then
    raise exception 'this point does not exist' using errcode = 'PT404';
  end if;

  insert into private.credential_history (point_id, created_by)
  select wanted_id, (select auth.uid()) from unnest(wanted_ids) wanted_id;

  return query
  select answer, wanted_id, private.create_point_credential(wanted_id)
  from unnest(wanted_ids) wanted_id;
end;
$$;

grant execute on function public.enter_pin(text), public.create_credentials(uuid, uuid[]) to authenticated;
