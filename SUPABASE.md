# غلاف × Supabase — إعداد الحسابات السحابية

الموقع بيشتغل بدون Supabase (حسابات محلية على الجهاز). لتفعيل الحسابات
السحابية والمزامنة بين الأجهزة:

## ١) أنشئ مشروع Supabase
1. ادخل supabase.com وأنشئ مشروعًا جديدًا (الخطة المجانية تكفي للبداية).
2. من **Project Settings → API** انسخ:
   - `Project URL`
   - `anon public` key (هذا آمن للنشر بالمتصفح، الحماية بـ RLS)

## ٢) حط المفاتيح
انسخ `.env.example` إلى `.env` وعبّيه:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

ثم أعد البناء (`npm run build`) وانشر `docs/` كالعادة. بدون هالمفاتيح
الموقع بيضل شغال بوضع محلي وما بينكسر شي.

## ٣) الجداول وسياسات RLS
من **SQL Editor** بالمشروع، شغّل:

```sql
-- ملف المستخدم (ينشأ تلقائيًا عند التسجيل)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  role text not null default 'customer', -- customer | merchant
  created_at timestamptz not null default now()
);

create table public.designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  data jsonb not null,
  status text not null default 'new', -- new | confirmed | done
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.designs  enable row level security;
alter table public.orders   enable row level security;

-- كل مستخدم يشوف/يعدّل بياناته بس
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own designs" on public.designs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own orders read" on public.orders
  for select using (auth.uid() = user_id);
create policy "own orders insert" on public.orders
  for insert with check (auth.uid() = user_id);

-- التاجر (role = merchant) يشوف كل الطلبات ويحدّث حالتها
create policy "merchant orders" on public.orders
  for all using (
    exists (select 1 from public.profiles p
            where p.id = auth.uid() and p.role = 'merchant')
  );

-- إنشاء profile تلقائيًا عند تسجيل مستخدم جديد
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, new.raw_user_meta_data->>'name')
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

## ٤) إعدادات Auth
- **Authentication → Providers → Email**: فعّله.
- للتسجيل الفوري بدون تأكيد بريد: عطّل **Confirm email**
  (الموقع بيتعامل مع الحالتين وبيعرض رسالة التأكيد إذا كانت مفعّلة).
- **Authentication → URL Configuration**: حط رابط الموقع
  `https://hiythamali.github.io/Ghilaf--/` كـ Site URL.

## ٥) حساب التاجر
بعد ما تسجّل حسابك بالموقع، من **Table Editor → profiles** غيّر
`role` لحسابك إلى `merchant` — هيك بتصير تشوف كل الطلبات.
لوحة التاجر الحالية بالموقع (`#/admin` برقم سرّي) بتضل شغالة كما هي.

## ملاحظات
- كود العميل: `src/lib/supabase.ts` (تسجيل/دخول/خروج + مزامنة تصميم/طلب).
- صفحة الحساب: `#/account` — تعرض التصميم والطلبات من الستور المحلي،
  ومع Supabase بصير الحساب نفسه سحابيًا.
- لا تحط مفتاح `service_role` بالموقع أبدًا — بس `anon`.

## ٦) التجار والواجهات (Merchant tool)
التاجر هو العميل نفسه — حساب واحد. كل حساب ممكن ينشئ متجرًا واحدًا،
يضيف منتجاته، ويشارك رابط واجهته `#/s/<slug>`. الطلب من واجهته
بينحفظ عنده وبيوصله واتساب.

```sql
create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  store_name text not null,
  slug text not null unique,
  whatsapp text not null,
  zone text not null default 'gaza',
  created_at timestamptz not null default now()
);

-- منتجات التاجر: ستيكر / كفر / جوال، بنفس شكل الكتالوج المحلي
create table public.merchant_items (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  kind text not null check (kind in ('patch','color','model')),
  data jsonb not null, -- {name, price, art:{kind:'img',src}, ...}
  created_at timestamptz not null default now()
);

alter table public.orders add column if not exists merchant_id uuid references public.merchants(id);
alter table public.merchants enable row level security;
alter table public.merchant_items enable row level security;

-- الواجهة عامة: أي زائر يشوف المتجر ومنتجاته (لازم لرابط المشاركة)
create policy "public merchants read" on public.merchants for select using (true);
create policy "public items read" on public.merchant_items for select using (true);
-- صاحب المتجر بس بيعدّل
create policy "own merchant" on public.merchants
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "own items" on public.merchant_items
  for all using (exists (select 1 from public.merchants m
    where m.id = merchant_id and m.owner_id = auth.uid()))
  with check (exists (select 1 from public.merchants m
    where m.id = merchant_id and m.owner_id = auth.uid()));
-- الزبون بينشئ طلب، والتاجر بيشوف طلبات متجره بس
create policy "anyone orders insert" on public.orders for insert with check (true);
create policy "merchant own orders" on public.orders
  for select using (exists (select 1 from public.merchants m
    where m.id = merchant_id and m.owner_id = auth.uid()));
```

صور الستيكرات: ارفعها على Storage bucket عام `stickers` وحط الرابط
بـ `data.art.src` (محليًا بتنحفظ Data-URI مصغّرة 512px).

## خطوات المالك البسيطة (٥ دقائق)
1. supabase.com → مشروع جديد → Project Settings → API: انسخ Project URL و anon public.
2. حطهم بملف `.env`: `VITE_SUPABASE_URL=...` و `VITE_SUPABASE_ANON_KEY=...` ثم ابنِ وانشر.
3. SQL Editor: شغّل SQL الجداول فوق + جداول `merchants` و`merchant_items` من MERCHANT.md.
4. Authentication → Providers → Google: فعّله والصق Client ID/Secret من Google Cloud، وحط Redirect URL اللي بيظهر لك.
5. Authentication → URL Configuration: ضيف رابط الموقع `https://hiythamali.github.io/Ghilaf--/`.
6. Apple: نفس المكان Providers → Apple (يحتاج حساب Apple Developer) — الزر موجود وجاهز.
بدون هالخطوات الموقع شغال محليًا بالكامل.

## المحفظة (wallets / wallet_transactions)
```sql
create table public.wallets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users,        -- حساب البائع/المشتري
  merchant_id uuid references public.merchants,
  currency text default 'ILS',
  created_at timestamptz default now(),
  unique (owner_id, merchant_id)
);
create table public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid references public.wallets not null,
  order_id text, kind text check (kind in ('sale','payment','withdraw_request')),
  amount numeric not null,                    -- موجب إضافة، سالب خصم/سحب
  status text check (status in ('pending','confirmed','requested','paid')),
  note text, created_at timestamptz default now()
);
alter table public.wallets enable row level security;
alter table public.wallet_transactions enable row level security;
create policy "own wallet" on public.wallets
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "own txns read" on public.wallet_transactions
  for select using (exists (select 1 from public.wallets w
    where w.id = wallet_id and w.owner_id = auth.uid()));
-- الإضافة/التأكيد من السيرفر فقط (service_role) عند تأكيد الطلب،
-- وطلب السحب بينشئه صاحب المحفظة:
create policy "own withdraw insert" on public.wallet_transactions
  for insert with check (kind = 'withdraw_request' and exists
    (select 1 from public.wallets w where w.id = wallet_id and w.owner_id = auth.uid()));
```
الرصيد = مجموع `confirmed` ناقص طلبات السحب `requested` (نفس حساب الواجهة).
