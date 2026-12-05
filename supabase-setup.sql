-- Black Market | Minsk: общая база объявлений (текстовая таблица, фото — base64-код внутри)
-- Supabase → SQL Editor → New query → вставить всё → Run

create table if not exists public.ads (
  id uuid primary key,
  type text not null check (type in ('sell','buy')),
  cat text not null check (cat in ('Дома','Квартиры','Бизнесы','Машины','Скины','Сим карты','Номерные знаки','Аксессуары')),
  title text not null check (char_length(title) between 1 and 60),
  nick text not null check (char_length(nick) between 1 and 30),
  descr text not null check (char_length(descr) between 1 and 600),
  tg text not null check (tg ~ '^[A-Za-z0-9_]{5,32}$'),
  price bigint not null default 0 check (price >= 0),
  photos text[] not null default '{}' check (cardinality(photos) <= 3 and octet_length(array_to_string(photos,'')) < 400000),
  ts bigint not null default (extract(epoch from now()) * 1000)::bigint,
  token text not null,
  check (type = 'buy' or cardinality(photos) > 0)
);

alter table public.ads enable row level security;
revoke all on public.ads from anon, authenticated;
grant select (id,type,cat,title,nick,descr,tg,price,photos,ts) on public.ads to anon;
grant insert (id,type,cat,title,nick,descr,tg,price,photos,token) on public.ads to anon;
create policy "ads read" on public.ads for select to anon using (true);
create policy "ads add" on public.ads for insert to anon with check (true);

-- автор удаляет своё объявление по секретному токену (он хранится только в его браузере)
create or replace function public.delete_ad(p_id uuid, p_token text)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from public.ads where id = p_id and token = p_token;
  get diagnostics n = row_count;
  return n > 0;
end $$;
grant execute on function public.delete_ad(uuid, text) to anon;
