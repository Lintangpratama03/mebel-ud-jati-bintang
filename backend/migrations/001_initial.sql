create table if not exists users (
  id serial primary key,
  role text not null default 'user',
  name varchar(120) not null,
  phone varchar(30) not null unique,
  password_hash text not null,
  address text not null,
  district varchar(120) not null,
  regency varchar(120) not null,
  province varchar(120) not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists categories (
  id serial primary key,
  name varchar(120) not null,
  slug varchar(140) not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id serial primary key,
  category_id integer not null references categories(id) on delete restrict,
  name varchar(180) not null,
  slug varchar(200) not null unique,
  short_description text not null,
  description text not null,
  material varchar(180) not null,
  dimensions varchar(180) not null,
  price_from numeric(14, 2) not null default 0,
  image_url text not null,
  whatsapp_number varchar(30) not null default '6281234567890',
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists reviews (
  id serial primary key,
  user_id integer not null references users(id) on delete cascade,
  product_id integer not null references products(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title varchar(180) not null,
  message text not null,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists site_settings (
  id serial primary key,
  site_name varchar(180) not null default 'Mebel Jati Bintang',
  hero_tagline text not null default 'Furnitur jati untuk rumah, ruang usaha, dan kebutuhan custom',
  hero_description text not null default 'Katalog di website ini adalah contoh model. Ukuran, bahan, warna, dan detail pesanan bisa disesuaikan lewat WhatsApp.',
  phone varchar(30) not null default '6281234567890',
  email varchar(120) not null default 'halo@mebeljati.test',
  address text not null default 'Jl. Contoh No. 123',
  location_label varchar(180) not null default 'Lihat lokasi workshop',
  location_url text not null default 'https://maps.google.com',
  location_embed_url text not null default '',
  about_title varchar(180) not null default 'Mebel jati murni dari TPK',
  about_description text not null default 'Kami menghadirkan mebel jati murni dari TPK dengan proses pengerjaan yang rapi, pilihan finishing yang matang, dan pendekatan custom sesuai kebutuhan ruang.',
  updated_at timestamptz not null default now()
);

create table if not exists payment_methods (
  id serial primary key,
  name varchar(120) not null,
  account_name varchar(180) not null default '',
  account_number varchar(120) not null default '',
  image_url text not null,
  notes text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
