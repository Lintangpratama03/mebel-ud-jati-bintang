alter table if exists reviews
  add column if not exists image_url text not null default '';

create table if not exists testimonials (
  id serial primary key,
  customer_name varchar(160) not null,
  title varchar(180) not null default '',
  message text not null default '',
  image_url text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists about_sections (
  id serial primary key,
  title varchar(180) not null,
  description text not null default '',
  image_url text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
