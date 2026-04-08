import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { query } from "./db.js";
import {
  adminOnly,
  authRequired,
  comparePassword,
  hashPassword,
  signToken,
} from "./auth.js";
import { PRODUCT_SELECT } from "./queries.js";
import { fail, ok, slugify } from "./utils.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, "../uploads/media");
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    const safeExtension = extension || ".jpg";
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExtension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const app = express();
app.use(cors());
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Backend Mebel Jati Bintang aktif.",
    docs: {
      health: "/api/health",
      publicHome: "/api/public/home",
      publicCatalog: "/api/public/catalog",
    },
  });
});

app.get("/api/health", (req, res) => ok(res, { status: "ok" }));

app.get("/api/public/settings", async (req, res) => {
  const [settings, payments] = await Promise.all([
    query("select * from site_settings limit 1"),
    query(
      "select * from payment_methods where is_active = true order by sort_order asc, name asc"
    ),
  ]);
  return ok(res, { ...(settings.rows[0] || {}), payment_methods: payments.rows });
});

app.get("/api/public/home", async (req, res) => {
  const [settings, categories, products, reviews, testimonials, counts, payments] = await Promise.all([
    query("select * from site_settings limit 1"),
    query("select * from categories order by sort_order asc, name asc"),
    query(
      `${PRODUCT_SELECT} where p.is_published = true order by p.is_featured desc, p.sort_order asc, p.created_at desc limit 8`
    ),
    query(`
      select r.id, r.rating, r.title, r.message, u.name as user_name
      from reviews r
      join users u on u.id = r.user_id
      where r.is_approved = true
      order by r.created_at desc
      limit 6
    `),
    query(`
      select *
      from testimonials
      where is_published = true
      order by sort_order asc, created_at desc
      limit 6
    `),
    query(`
      select
        (select count(*) from products where is_published = true) as products,
        (select count(*) from categories) as categories,
        (select count(*) from reviews where is_approved = true) as reviews,
        (select count(*) from payment_methods where is_active = true) as payments,
        (select count(*) from testimonials where is_published = true) as testimonials
    `),
    query(
      "select * from payment_methods where is_active = true order by sort_order asc, name asc"
    ),
  ]);

  return ok(res, {
    settings: settings.rows[0] || {},
    categories: categories.rows,
    products: products.rows,
    reviews: reviews.rows,
    testimonials: testimonials.rows,
    payments: payments.rows,
    stats: [
      { label: "Produk aktif", value: counts.rows[0].products },
      { label: "Kategori", value: counts.rows[0].categories },
      { label: "Ulasan tampil", value: counts.rows[0].reviews },
      { label: "Metode bayar", value: counts.rows[0].payments },
      { label: "Testimoni foto", value: counts.rows[0].testimonials },
    ],
  });
});

app.get("/api/public/catalog", async (req, res) => {
  const [categories, products, payments] = await Promise.all([
    query("select * from categories order by sort_order asc, name asc"),
    query(
      `${PRODUCT_SELECT} where p.is_published = true order by p.is_featured desc, p.sort_order asc, p.created_at desc`
    ),
    query(
      "select * from payment_methods where is_active = true order by sort_order asc, name asc"
    ),
  ]);

  return ok(res, {
    categories: categories.rows,
    products: products.rows,
    payment_methods: payments.rows,
  });
});

app.get("/api/public/products/:slug", async (req, res) => {
  const product = await query(`${PRODUCT_SELECT} where p.slug = $1 limit 1`, [
    req.params.slug,
  ]);
  if (!product.rows[0]) return fail(res, 404, "Produk tidak ditemukan.");

  const reviews = await query(
    `
    select r.id, r.rating, r.title, r.message, r.image_url, u.name as user_name
    from reviews r
    join users u on u.id = r.user_id
    where r.product_id = $1 and r.is_approved = true
    order by r.created_at desc
  `,
    [product.rows[0].id]
  );

  const [payments, testimonials] = await Promise.all([
    query("select * from payment_methods where is_active = true order by sort_order asc, name asc"),
    query("select * from testimonials where is_published = true order by sort_order asc, created_at desc limit 6"),
  ]);

  return ok(res, {
    product: product.rows[0],
    reviews: reviews.rows,
    payment_methods: payments.rows,
    testimonials: testimonials.rows,
  });
});

app.get("/api/public/about", async (req, res) => {
  const [settings, sections] = await Promise.all([
    query("select * from site_settings limit 1"),
    query("select * from about_sections where is_published = true order by sort_order asc, created_at asc"),
  ]);
  return ok(res, {
    settings: settings.rows[0] || {},
    sections: sections.rows,
  });
});

app.post("/api/auth/register", async (req, res) => {
  const { phone, password, name, address, district, regency, province } =
    req.body;
  if (
    !phone ||
    !password ||
    !name ||
    !address ||
    !district ||
    !regency ||
    !province
  ) {
    return fail(res, 422, "Semua field registrasi wajib diisi.");
  }

  const exists = await query("select id from users where phone = $1 limit 1", [
    phone,
  ]);
  if (exists.rows[0]) return fail(res, 422, "Nomor HP sudah terdaftar.");

  const passwordHash = await hashPassword(password);
  const result = await query(
    `
    insert into users (role, name, phone, password_hash, address, district, regency, province)
    values ('user', $1, $2, $3, $4, $5, $6, $7)
    returning id, role, name, phone, address, district, regency, province
  `,
    [name, phone, passwordHash, address, district, regency, province]
  );

  const user = result.rows[0];
  return ok(res, { user, token: signToken(user) }, "Registrasi berhasil.");
});

app.post("/api/auth/login", async (req, res) => {
  const { phone, password } = req.body;
  const result = await query(
    "select * from users where phone = $1 and is_active = true limit 1",
    [phone]
  );
  const user = result.rows[0];

  if (!user || !(await comparePassword(password, user.password_hash))) {
    return fail(res, 401, "Nomor HP atau password salah.");
  }

  const safeUser = {
    id: user.id,
    role: user.role,
    name: user.name,
    phone: user.phone,
    address: user.address,
    district: user.district,
    regency: user.regency,
    province: user.province,
  };

  return ok(res, { user: safeUser, token: signToken(safeUser) }, "Login berhasil.");
});

app.get("/api/auth/me", authRequired, async (req, res) => ok(res, req.user));

app.post("/api/reviews", authRequired, async (req, res) => {
  const { product_id, rating, title, message, image_url } = req.body;
  if (!product_id || !rating || !title || !message) {
    return fail(res, 422, "Data ulasan belum lengkap.");
  }

  await query(
    `
    insert into reviews (user_id, product_id, rating, title, message, image_url, is_approved)
    values ($1, $2, $3, $4, $5, $6, false)
  `,
    [req.user.id, product_id, rating, title, message, image_url || ""]
  );

  return ok(res, null, "Ulasan berhasil dikirim.");
});

app.post(
  "/api/admin/uploads/image",
  authRequired,
  upload.single("image"),
  async (req, res) => {
    if (!req.file) {
      return fail(res, 422, "File gambar wajib diunggah.");
    }

    const imageUrl = `/uploads/media/${req.file.filename}`;
    return ok(res, { image_url: imageUrl }, "Gambar berhasil diunggah.");
  }
);

app.get("/api/admin/dashboard", authRequired, adminOnly, async (req, res) => {
  const [counts, latestReviews, featuredProducts, payments, testimonials] = await Promise.all([
    query(`
    select
      (select count(*) from categories) as categories,
      (select count(*) from products) as products,
      (select count(*) from reviews) as reviews,
      (select count(*) from users where role = 'user') as users,
      (select count(*) from reviews where is_approved = false) as pending_reviews,
      (select count(*) from payment_methods where is_active = true) as payment_methods,
      (select count(*) from testimonials where is_published = true) as testimonials,
      (select coalesce(round(avg(rating) filter (where is_approved = true), 1), 0) from reviews) as average_rating
  `),
    query(`
      select r.id, r.title, r.rating, r.is_approved, u.name as user_name, p.name as product_name
      from reviews r
      join users u on u.id = r.user_id
      join products p on p.id = r.product_id
      order by r.created_at desc
      limit 5
    `),
    query(
      `${PRODUCT_SELECT} where p.is_published = true order by p.is_featured desc, p.created_at desc limit 4`
    ),
    query(
      "select * from payment_methods order by sort_order asc, name asc limit 6"
    ),
    query("select * from testimonials order by created_at desc limit 4"),
  ]);

  const row = counts.rows[0];
  return ok(res, {
    summary: [
      { label: "Kategori", value: row.categories },
      { label: "Produk", value: row.products },
      { label: "User", value: row.users },
      { label: "Ulasan pending", value: row.pending_reviews },
      { label: "Rata-rata bintang", value: row.average_rating },
      { label: "Metode bayar", value: row.payment_methods },
      { label: "Testimoni foto", value: row.testimonials },
    ],
    latest_reviews: latestReviews.rows,
    featured_products: featuredProducts.rows,
    payment_methods: payments.rows,
    testimonials: testimonials.rows,
  });
});

app.get("/api/admin/categories", authRequired, adminOnly, async (req, res) => {
  const result = await query(
    "select * from categories order by sort_order asc, name asc"
  );
  ok(res, result.rows);
});

app.post("/api/admin/categories", authRequired, adminOnly, async (req, res) => {
  const { name, description, sort_order } = req.body;
  if (!name) return fail(res, 422, "Nama kategori wajib diisi.");
  const slug = slugify(name);
  const result = await query(
    `
    insert into categories (name, slug, description, sort_order)
    values ($1, $2, $3, $4)
    returning *
  `,
    [name, slug, description || "", sort_order || 0]
  );
  ok(res, result.rows[0], "Kategori berhasil dibuat.");
});

app.put("/api/admin/categories/:id", authRequired, adminOnly, async (req, res) => {
  const { name, description, sort_order } = req.body;
  if (!name) return fail(res, 422, "Nama kategori wajib diisi.");
  const slug = slugify(name);
  const result = await query(
    `
    update categories
    set name = $1, slug = $2, description = $3, sort_order = $4
    where id = $5
    returning *
  `,
    [name, slug, description || "", sort_order || 0, req.params.id]
  );
  ok(res, result.rows[0], "Kategori berhasil diperbarui.");
});

app.delete("/api/admin/categories/:id", authRequired, adminOnly, async (req, res) => {
  await query("delete from categories where id = $1", [req.params.id]);
  ok(res, null, "Kategori berhasil dihapus.");
});

app.get("/api/admin/products", authRequired, adminOnly, async (req, res) => {
  const result = await query(`${PRODUCT_SELECT} order by p.created_at desc`);
  ok(res, result.rows);
});

app.post("/api/admin/products", authRequired, adminOnly, async (req, res) => {
  const {
    category_id,
    name,
    short_description,
    description,
    material,
    dimensions,
    price_from,
    image_url,
    is_featured,
    is_published,
    sort_order,
  } = req.body;

  if (
    !category_id ||
    !name ||
    !short_description ||
    !description ||
    !material ||
    !dimensions ||
    !price_from ||
    !image_url
  ) {
    return fail(res, 422, "Lengkapi data produk terlebih dahulu.");
  }

  const slug = slugify(name);
  const result = await query(
    `
    insert into products
      (category_id, name, slug, short_description, description, material, dimensions, price_from, image_url, is_featured, is_published, whatsapp_number, sort_order)
    values
      ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    returning *
  `,
    [
      category_id,
      name,
      slug,
      short_description,
      description,
      material,
      dimensions,
      price_from,
      image_url,
      !!is_featured,
      !!is_published,
      "6281234567890",
      sort_order || 0,
    ]
  );

  ok(res, result.rows[0], "Produk berhasil dibuat.");
});

app.put("/api/admin/products/:id", authRequired, adminOnly, async (req, res) => {
  const {
    category_id,
    name,
    short_description,
    description,
    material,
    dimensions,
    price_from,
    image_url,
    is_featured,
    is_published,
    sort_order,
  } = req.body;

  if (!category_id || !name || !short_description || !description || !material || !dimensions || !price_from || !image_url) {
    return fail(res, 422, "Lengkapi data produk terlebih dahulu.");
  }

  const slug = slugify(name);
  const result = await query(
    `
    update products
    set category_id = $1, name = $2, slug = $3, short_description = $4, description = $5, material = $6, dimensions = $7, price_from = $8, image_url = $9, is_featured = $10, is_published = $11, sort_order = $12, updated_at = now()
    where id = $13
    returning *
  `,
    [
      category_id,
      name,
      slug,
      short_description,
      description,
      material,
      dimensions,
      price_from,
      image_url,
      !!is_featured,
      !!is_published,
      sort_order || 0,
      req.params.id,
    ]
  );
  ok(res, result.rows[0], "Produk berhasil diperbarui.");
});

app.delete("/api/admin/products/:id", authRequired, adminOnly, async (req, res) => {
  await query("delete from products where id = $1", [req.params.id]);
  ok(res, null, "Produk berhasil dihapus.");
});

app.get("/api/admin/reviews", authRequired, adminOnly, async (req, res) => {
  const result = await query(`
    select r.*, u.name as user_name, p.name as product_name
    from reviews r
    join users u on u.id = r.user_id
    join products p on p.id = r.product_id
    order by r.created_at desc
  `);
  ok(res, result.rows);
});

app.put("/api/admin/reviews/:id", authRequired, adminOnly, async (req, res) => {
  const { title, message, rating, image_url, is_approved } = req.body;
  const result = await query(
    `
    update reviews
    set title = $1, message = $2, rating = $3, image_url = $4, is_approved = $5
    where id = $6
    returning *
  `,
    [title, message, rating, image_url || "", !!is_approved, req.params.id]
  );
  ok(res, result.rows[0], "Ulasan berhasil diperbarui.");
});

app.patch("/api/admin/reviews/:id", authRequired, adminOnly, async (req, res) => {
  const { is_approved } = req.body;
  const result = await query(
    "update reviews set is_approved = $1 where id = $2 returning *",
    [!!is_approved, req.params.id]
  );
  ok(res, result.rows[0], "Status ulasan diperbarui.");
});

app.delete("/api/admin/reviews/:id", authRequired, adminOnly, async (req, res) => {
  await query("delete from reviews where id = $1", [req.params.id]);
  ok(res, null, "Ulasan berhasil dihapus.");
});

app.get("/api/admin/payment-methods", authRequired, adminOnly, async (req, res) => {
  const result = await query(
    "select * from payment_methods order by sort_order asc, name asc"
  );
  ok(res, result.rows);
});

app.get("/api/admin/testimonials", authRequired, adminOnly, async (req, res) => {
  const result = await query("select * from testimonials order by sort_order asc, created_at desc");
  ok(res, result.rows);
});

app.post("/api/admin/testimonials", authRequired, adminOnly, async (req, res) => {
  const { customer_name, title, message, image_url, sort_order, is_published } = req.body;
  if (!customer_name || !image_url) {
    return fail(res, 422, "Nama pelanggan dan foto testimoni wajib diisi.");
  }
  const result = await query(
    `
    insert into testimonials (customer_name, title, message, image_url, sort_order, is_published)
    values ($1, $2, $3, $4, $5, $6)
    returning *
  `,
    [customer_name, title || "", message || "", image_url, sort_order || 0, is_published ?? true]
  );
  ok(res, result.rows[0], "Testimoni berhasil ditambahkan.");
});

app.put("/api/admin/testimonials/:id", authRequired, adminOnly, async (req, res) => {
  const { customer_name, title, message, image_url, sort_order, is_published } = req.body;
  if (!customer_name || !image_url) {
    return fail(res, 422, "Nama pelanggan dan foto testimoni wajib diisi.");
  }
  const result = await query(
    `
    update testimonials
    set customer_name = $1, title = $2, message = $3, image_url = $4, sort_order = $5, is_published = $6, updated_at = now()
    where id = $7
    returning *
  `,
    [customer_name, title || "", message || "", image_url, sort_order || 0, is_published ?? true, req.params.id]
  );
  ok(res, result.rows[0], "Testimoni berhasil diperbarui.");
});

app.delete("/api/admin/testimonials/:id", authRequired, adminOnly, async (req, res) => {
  await query("delete from testimonials where id = $1", [req.params.id]);
  ok(res, null, "Testimoni berhasil dihapus.");
});

app.get("/api/admin/about-sections", authRequired, adminOnly, async (req, res) => {
  const result = await query("select * from about_sections order by sort_order asc, created_at asc");
  ok(res, result.rows);
});

app.post("/api/admin/about-sections", authRequired, adminOnly, async (req, res) => {
  const { title, description, image_url, sort_order, is_published } = req.body;
  if (!title) {
    return fail(res, 422, "Judul section wajib diisi.");
  }
  const result = await query(
    `
    insert into about_sections (title, description, image_url, sort_order, is_published)
    values ($1, $2, $3, $4, $5)
    returning *
  `,
    [title, description || "", image_url || "", sort_order || 0, is_published ?? true]
  );
  ok(res, result.rows[0], "Section tentang berhasil ditambahkan.");
});

app.put("/api/admin/about-sections/:id", authRequired, adminOnly, async (req, res) => {
  const { title, description, image_url, sort_order, is_published } = req.body;
  if (!title) {
    return fail(res, 422, "Judul section wajib diisi.");
  }
  const result = await query(
    `
    update about_sections
    set title = $1, description = $2, image_url = $3, sort_order = $4, is_published = $5, updated_at = now()
    where id = $6
    returning *
  `,
    [title, description || "", image_url || "", sort_order || 0, is_published ?? true, req.params.id]
  );
  ok(res, result.rows[0], "Section tentang berhasil diperbarui.");
});

app.delete("/api/admin/about-sections/:id", authRequired, adminOnly, async (req, res) => {
  await query("delete from about_sections where id = $1", [req.params.id]);
  ok(res, null, "Section tentang berhasil dihapus.");
});

app.post("/api/admin/payment-methods", authRequired, adminOnly, async (req, res) => {
  const { name, account_name, account_number, image_url, notes, sort_order, is_active } = req.body;
  if (!name || !image_url) {
    return fail(res, 422, "Nama dan logo pembayaran wajib diisi.");
  }

  const result = await query(
    `
    insert into payment_methods (name, account_name, account_number, image_url, notes, sort_order, is_active)
    values ($1, $2, $3, $4, $5, $6, $7)
    returning *
  `,
    [
      name,
      account_name || "",
      account_number || "",
      image_url,
      notes || "",
      sort_order || 0,
      is_active ?? true,
    ]
  );
  ok(res, result.rows[0], "Metode pembayaran berhasil ditambahkan.");
});

app.put("/api/admin/payment-methods/:id", authRequired, adminOnly, async (req, res) => {
  const { name, account_name, account_number, image_url, notes, sort_order, is_active } = req.body;
  if (!name || !image_url) {
    return fail(res, 422, "Nama dan logo pembayaran wajib diisi.");
  }

  const result = await query(
    `
    update payment_methods
    set name = $1, account_name = $2, account_number = $3, image_url = $4, notes = $5, sort_order = $6, is_active = $7, updated_at = now()
    where id = $8
    returning *
  `,
    [name, account_name || "", account_number || "", image_url, notes || "", sort_order || 0, is_active ?? true, req.params.id]
  );
  ok(res, result.rows[0], "Metode pembayaran berhasil diperbarui.");
});

app.delete("/api/admin/payment-methods/:id", authRequired, adminOnly, async (req, res) => {
  await query("delete from payment_methods where id = $1", [req.params.id]);
  ok(res, null, "Metode pembayaran berhasil dihapus.");
});

app.get("/api/admin/settings", authRequired, adminOnly, async (req, res) => {
  const result = await query("select * from site_settings limit 1");
  ok(res, result.rows[0] || {});
});

app.put("/api/admin/settings", authRequired, adminOnly, async (req, res) => {
  const {
    site_name,
    hero_tagline,
    hero_description,
    about_title,
    about_description,
    phone,
    email,
    address,
    location_label,
    location_url,
    location_embed_url,
  } = req.body;
  const exists = await query("select id from site_settings limit 1");
  let result;

  if (exists.rows[0]) {
    result = await query(
      `
      update site_settings
      set site_name = $1, hero_tagline = $2, hero_description = $3, about_title = $4, about_description = $5, phone = $6, email = $7, address = $8, location_label = $9, location_url = $10, location_embed_url = $11, updated_at = now()
      where id = $12
      returning *
    `,
      [
        site_name,
        hero_tagline,
        hero_description,
        about_title,
        about_description,
        phone,
        email,
        address,
        location_label,
        location_url,
        location_embed_url,
        exists.rows[0].id,
      ]
    );
  } else {
    result = await query(
      `
      insert into site_settings (site_name, hero_tagline, hero_description, about_title, about_description, phone, email, address, location_label, location_url, location_embed_url)
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      returning *
    `,
      [
        site_name,
        hero_tagline,
        hero_description,
        about_title,
        about_description,
        phone,
        email,
        address,
        location_label,
        location_url,
        location_embed_url,
      ]
    );
  }

  ok(res, result.rows[0], "Pengaturan disimpan.");
});

app.use((error, req, res, next) => {
  console.error(error);
  fail(res, 500, "Terjadi kesalahan internal pada server.");
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
