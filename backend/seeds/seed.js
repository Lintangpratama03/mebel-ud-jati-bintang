import dotenv from "dotenv";
import { query, pool } from "../src/db.js";
import { hashPassword } from "../src/auth.js";

dotenv.config();

async function seed() {
  const adminPassword = await hashPassword("admin123");

  await query(
    `
    insert into users (role, name, phone, password_hash, address, district, regency, province)
    values ('admin', 'Admin Mebel', '628111111111', $1, 'Jl. Admin No. 1', 'Klojen', 'Malang', 'Jawa Timur')
    on conflict (phone) do nothing
  `,
    [adminPassword]
  );

  await query(`
    insert into categories (name, slug, description, sort_order)
    values
      ('Kursi Tamu', 'kursi-tamu', 'Kursi dan set sofa kayu untuk ruang tamu.', 1),
      ('Meja Makan', 'meja-makan', 'Set meja makan jati berbagai kapasitas.', 2),
      ('Lemari', 'lemari', 'Lemari pakaian, buffet, dan penyimpanan.', 3)
    on conflict (slug) do nothing
  `);

  await query(`
    insert into products (category_id, name, slug, short_description, description, material, dimensions, price_from, image_url, whatsapp_number, is_featured, is_published, sort_order)
    values
      ((select id from categories where slug = 'kursi-tamu'), 'Set Kursi Tamu Laras', 'set-kursi-tamu-laras', 'Nuansa elegan untuk ruang tamu klasik modern.', 'Set kursi tamu jati dengan bantalan tebal dan finishing natural walnut.', 'Kayu jati solid', '280 x 180 cm', 8500000, '/uploads/media/mebel-1.svg', '628111111111', true, true, 1),
      ((select id from categories where slug = 'meja-makan'), 'Meja Makan Praba 6 Kursi', 'meja-makan-praba-6-kursi', 'Meja makan keluarga dengan bentuk simpel berkelas.', 'Meja makan 6 kursi cocok untuk rumah minimalis dan cafe premium.', 'Kayu jati kombinasi top board tebal', '180 x 90 cm', 12400000, '/uploads/media/mebel-2.svg', '628111111111', true, true, 2),
      ((select id from categories where slug = 'lemari'), 'Lemari Pakaian Aruna', 'lemari-pakaian-aruna', 'Lemari jati dua pintu dengan laci bawah.', 'Lemari penyimpanan pakaian dengan desain ramping dan awet.', 'Kayu jati oven', '120 x 55 x 200 cm', 9600000, '/uploads/media/mebel-3.svg', '628111111111', false, true, 3)
    on conflict (slug) do nothing
  `);

  await query(`
    insert into site_settings (site_name, hero_tagline, phone, email, address)
    values ('Mebel Jati Bintang', 'Mebel jati untuk rumah, cafe, dan proyek custom', '628111111111', 'halo@mebeljati.test', 'Jl. Contoh Furnitur No. 8, Malang')
    on conflict do nothing
  `);

  await query(`
    update site_settings
    set
      hero_tagline = 'Mebel jati yang enak dilihat, kuat dipakai, dan bisa disesuaikan sesuai kebutuhan ruang',
      hero_description = 'Katalog ini adalah contoh model. Harga di website dimulai dari kisaran tertentu dan bisa berubah tergantung ukuran, bahan, finishing, dan detail pesanan.',
      about_title = 'Mebel jati murni dari TPK',
      about_description = 'Kami menghadirkan mebel jati murni dari TPK dengan proses pengerjaan yang rapi, pilihan finishing yang matang, dan pendekatan custom sesuai kebutuhan ruang.',
      location_label = 'Buka lokasi workshop',
      location_url = 'https://maps.app.goo.gl/ti99GmXLWPKgzLVdA',
      location_embed_url = 'https://www.google.com/maps?q=Malang&output=embed'
  `);

  const userPassword = await hashPassword("user12345");
  await query(
    `
    insert into users (role, name, phone, password_hash, address, district, regency, province)
    values ('user', 'Pelanggan Contoh', '628222222222', $1, 'Jl. Mawar 4', 'Lowokwaru', 'Malang', 'Jawa Timur')
    on conflict (phone) do nothing
  `,
    [userPassword]
  );

  await query(`
    insert into reviews (user_id, product_id, rating, title, message, is_approved)
    select
      (select id from users where phone = '628222222222'),
      (select id from products where slug = 'set-kursi-tamu-laras'),
      5,
      'Kualitas kayunya mantap',
      'Finishing rapi dan admin responsif saat konsultasi.',
      true
    where not exists (
      select 1 from reviews where title = 'Kualitas kayunya mantap'
    )
  `);

  await query(`
    insert into testimonials (customer_name, title, message, image_url, sort_order, is_published)
    select * from (
      values
        ('Pelanggan Proyek Rumah', 'Foto hasil pemasangan', 'Dokumentasi hasil jadi dari pesanan custom kursi tamu jati.', '/uploads/media/mebel-1.svg', 1, true),
        ('Pelanggan Ruang Makan', 'Set meja makan', 'Contoh dokumentasi visual yang ditambahkan admin meskipun pelanggan tidak menulis ulasan.', '/uploads/media/mebel-2.svg', 2, true)
    ) as v(customer_name, title, message, image_url, sort_order, is_published)
    where not exists (
      select 1 from testimonials t where t.customer_name = v.customer_name
    )
  `);

  await query(`
    insert into about_sections (title, description, image_url, sort_order, is_published)
    select * from (
      values
        ('Bahan jati terpilih', 'Kami memilih mebel jati murni dari TPK sebagai dasar kualitas utama produk.', '/uploads/media/mebel-3.svg', 1, true),
        ('Pengerjaan yang rapi', 'Setiap model dikerjakan dengan perhatian pada proporsi, sambungan, dan finishing.', '/uploads/media/mebel-1.svg', 2, true),
        ('Custom sesuai ruang', 'Ukuran, model, dan detail mebel bisa menyesuaikan kebutuhan ruangan Anda.', '/uploads/media/mebel-2.svg', 3, true)
    ) as v(title, description, image_url, sort_order, is_published)
    where not exists (
      select 1 from about_sections a where a.title = v.title
    )
  `);

  await query(`
    insert into payment_methods (name, account_name, account_number, image_url, notes, sort_order, is_active)
    select * from (
      values
        ('QRIS', 'Mebel Jati Bintang', '-', '/uploads/media/logo-qris.svg', 'Bisa scan QR saat transaksi disepakati.', 1, true),
        ('BRI', 'Mebel Jati Bintang', '1234567890', '/uploads/media/logo-bri.svg', 'Transfer ke rekening BRI.', 2, true),
        ('SeaBank', 'Mebel Jati Bintang', '9988776655', '/uploads/media/logo-seabank.svg', 'Transfer SeaBank.', 3, true),
        ('DANA', 'Mebel Jati Bintang', '081234567890', '/uploads/media/logo-dana.svg', 'Pembayaran ke nomor DANA.', 4, true),
        ('Mandiri', 'Mebel Jati Bintang', '112233445566', '/uploads/media/logo-mandiri.svg', 'Transfer rekening Mandiri.', 5, true),
        ('Jago', 'Mebel Jati Bintang', '9988998899', '/uploads/media/logo-jago.svg', 'Transfer Bank Jago.', 6, true)
    ) as v(name, account_name, account_number, image_url, notes, sort_order, is_active)
    where not exists (
      select 1 from payment_methods pm where pm.name = v.name
    )
  `);

  await pool.end();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
