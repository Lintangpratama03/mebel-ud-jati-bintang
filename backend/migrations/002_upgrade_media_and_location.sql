alter table if exists site_settings
  add column if not exists location_embed_url text not null default '',
  add column if not exists about_title varchar(180) not null default 'Mebel jati murni dari TPK',
  add column if not exists about_description text not null default 'Kami menghadirkan mebel jati murni dari TPK dengan proses pengerjaan yang rapi, pilihan finishing yang matang, dan pendekatan custom sesuai kebutuhan ruang.';

