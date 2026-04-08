import { useEffect, useMemo, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "./modules/auth/AuthContext";
import { apiFetch, apiForm, resolveMediaUrl } from "./modules/api";
import {
  PaymentMethodList,
  PaginationControls,
  ProductCard,
  RatingStars,
  SectionTitle,
  buildWhatsAppLink,
  formatCurrency,
} from "./modules/components";

const DASHBOARD_CARD_COLORS = [
  "from-brand-600 via-brand-500 to-amber-400",
  "from-stone-900 via-brand-800 to-brand-600",
  "from-amber-500 via-orange-400 to-brand-500",
  "from-emerald-600 via-teal-500 to-cyan-500",
  "from-rose-500 via-fuchsia-500 to-brand-500",
  "from-sky-600 via-indigo-500 to-brand-500",
];

function usePublicData() {
  const [data, setData] = useState({
    settings: {},
    categories: [],
    products: [],
    reviews: [],
    testimonials: [],
    payments: [],
    stats: [],
  });

  useEffect(() => {
    apiFetch("/public/home").then((result) => setData(result.data)).catch(() => null);
  }, []);

  return data;
}

function AdminSectionShell({ title, description, children, aside }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-stone-900">{title}</h2>
          <p className="mt-2 max-w-2xl text-stone-600">{description}</p>
        </div>
        {aside}
      </div>
      {children}
    </div>
  );
}

function paginateItems(items, page, perPage) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;
  return {
    page: safePage,
    totalPages,
    totalItems: items.length,
    items: items.slice(start, start + perPage),
  };
}

function usePaginatedItems(items, perPage) {
  const [page, setPage] = useState(1);
  const result = useMemo(() => paginateItems(items, page, perPage), [items, page, perPage]);

  useEffect(() => {
    setPage(1);
  }, [items.length, perPage]);

  useEffect(() => {
    if (page > result.totalPages) setPage(result.totalPages);
  }, [page, result.totalPages]);

  return { ...result, setPage };
}

function EChartCard({ title, subtitle, option, height = 320 }) {
  const chartRef = useRef(null);

  useEffect(() => {
    if (!chartRef.current || !window.echarts) return undefined;

    const chart = window.echarts.init(chartRef.current);
    chart.setOption(option);

    const handleResize = () => chart.resize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.dispose();
    };
  }, [option]);

  return (
    <div className="card overflow-hidden p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-stone-900">{title}</h3>
          {subtitle ? <p className="mt-1 text-sm text-stone-500">{subtitle}</p> : null}
        </div>
        <div className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
          Live Data
        </div>
      </div>
      <div ref={chartRef} style={{ height }} className="mt-4 w-full" />
    </div>
  );
}

function PublicHeroPanel({ children, className = "" }) {
  return (
    <div className={`glass-card relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.55),transparent_30%)]" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function SectionDivider() {
  return (
    <div className="container-app py-4">
      <div className="h-px bg-gradient-to-r from-transparent via-stone-300 to-transparent" />
    </div>
  );
}

export function LandingPage() {
  const context = useOutletContext();
  const { settings, categories, products, reviews, testimonials, payments, stats } = usePublicData();
  const mergedSettings = settings?.site_name ? settings : context.settings || {};
  const waAskHref = buildWhatsAppLink(
    mergedSettings.phone,
    "Halo, saya ingin bertanya tentang pilihan mebel dan model yang cocok untuk kebutuhan saya."
  );
  const featuredProducts = products.slice(0, 6);
  const highlightProduct = featuredProducts[0];

  return (
    <div className="overflow-hidden pb-8">
      <section className="relative px-4 pt-8 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
          <div className="mesh-lines" />
        </div>

        <div className="container-app relative grid gap-8 xl:grid-cols-[1.08fr_0.92fr]">
          <PublicHeroPanel className="px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
            <div className="inline-flex items-center gap-3 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-brand-700">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_6px_rgba(34,197,94,0.14)]" />
              Mebel Jati Bintang
            </div>
            <h1 className="hero-reveal mt-6 max-w-4xl font-display text-4xl leading-[1.02] text-stone-950 sm:text-5xl lg:text-6xl">
              {mergedSettings.hero_tagline || "Mebel jati yang elegan, hangat, dan enak dilihat sejak pandangan pertama."}
            </h1>
            <p className="hero-reveal-delay mt-6 max-w-2xl text-lg leading-8 text-stone-600">
              {mergedSettings.hero_description || "Beranda dibuat lebih hidup agar pengunjung langsung fokus ke produk, suasana workshop, dan langkah pemesanan yang terasa sederhana."}
            </p>
            <div className="hero-reveal-delay-2 mt-8 flex flex-wrap gap-4">
              <Link to="/catalog" className="btn-primary">Lihat katalog</Link>
              <a href={waAskHref} className="btn-secondary" target="_blank" rel="noreferrer">Tanya via WhatsApp</a>
              <Link to="/payment-methods" className="btn-secondary">Metode bayar</Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((item, index) => (
                <div
                  key={item.label}
                  className="shine-card fade-up rounded-[1.75rem] border border-white/70 bg-white/78 p-5 backdrop-blur"
                  style={{ animationDelay: `${index * 120}ms` }}
                >
                  <p className="text-sm uppercase tracking-[0.22em] text-stone-500">{item.label}</p>
                  <p className="mt-3 text-3xl font-bold text-stone-950">{item.value}</p>
                </div>
              ))}
            </div>
          </PublicHeroPanel>

          <div className="grid gap-6">
            <PublicHeroPanel className="p-4 sm:p-5">
              <div className="relative overflow-hidden rounded-[2rem]">
                <img
                  src={resolveMediaUrl(highlightProduct?.image_url) || "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80"}
                  alt={highlightProduct?.name || "Produk unggulan"}
                  className="hero-image h-[320px] w-full object-cover sm:h-[380px] lg:h-[460px]"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,12,7,0.02)_0%,rgba(17,12,7,0.58)_100%)]" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-xs uppercase tracking-[0.28em] text-white/70">Sorotan Minggu Ini</p>
                  <h2 className="mt-3 text-3xl font-bold">{highlightProduct?.name || "Model Ruang Tamu Premium"}</h2>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-white/80">
                    {highlightProduct?.short_description || "Model contoh untuk inspirasi pesanan custom yang tetap rapi, hangat, dan modern."}
                  </p>
                </div>
              </div>
            </PublicHeroPanel>

            <div className="grid gap-4 sm:grid-cols-2">
              <PublicHeroPanel className="px-6 py-6">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Pemesanan Fleksibel</p>
                <p className="mt-3 text-xl font-bold text-stone-900">Ukuran, warna, finishing, dan bahan bisa dibicarakan dulu.</p>
              </PublicHeroPanel>
              <PublicHeroPanel className="px-6 py-6">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Respons Cepat</p>
                <p className="mt-3 text-xl font-bold text-stone-900">Alur tanya sampai deal dibuat singkat dan mudah dipahami.</p>
              </PublicHeroPanel>
            </div>
          </div>
        </div>
      </section>

      <section className="container-app py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle
            eyebrow="Kategori"
            title="Arah pilihan model dibuat singkat, visual, dan mudah dibuka"
            description="Kategori tetap ada, tapi tulisan dibuat ringkas supaya perhatian pengunjung tetap ke foto produk."
          />
          <Link to="/catalog" className="rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-brand-500 hover:text-brand-600">
            Buka katalog penuh
          </Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              to={`/catalog?category=${category.slug}`}
              className="category-card fade-up group block rounded-[2rem] border border-stone-200 bg-white/85 p-6 shadow-soft"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm uppercase tracking-[0.28em] text-brand-600">{category.name}</p>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition duration-500 group-hover:translate-x-1">→</span>
              </div>
              <p className="mt-5 max-w-sm text-sm leading-7 text-stone-600">
                {category.description || "Pilihan model dibuat padat dan langsung ke kebutuhan ruang."}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <SectionDivider />

      <section className="container-app py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle
            eyebrow="Produk Pilihan"
            title="Lebih sedikit kata, lebih banyak fokus ke bentuk dan detail produk"
            description="Card katalog diberi animasi hover yang lebih terasa, tapi tetap elegan dan ringan."
          />
          <Link to="/catalog" className="text-sm font-semibold text-brand-600">Lihat semua produk</Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featuredProducts.map((product, index) => (
            <div key={product.id} className="fade-up" style={{ animationDelay: `${index * 110}ms` }}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      <section className="relative py-20">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.82)_18%,rgba(255,255,255,0.82)_82%,rgba(255,255,255,0)_100%)]" />
        <div className="container-app relative grid gap-10 lg:grid-cols-[1fr_1.05fr]">
          <div className="space-y-4">
            <SectionTitle eyebrow="Cara Pesan" title="Empat langkah singkat yang mudah diikuti" />
            {[
              { title: "Pilih model", text: "Lihat foto produk lalu pilih model yang paling mendekati kebutuhan." },
              { title: "Tanya detail", text: "Kirim ukuran ruang, warna, atau bahan yang diinginkan lewat WhatsApp." },
              { title: "Terima kisaran", text: "Admin bantu jelaskan opsi dan kisaran harga sesuai detail pesanan." },
              { title: "Lanjut proses", text: "Jika sudah cocok, pesanan diteruskan ke tahap produksi dan pembayaran." },
            ].map((step, index) => (
              <div key={step.title} className="step-card flex gap-4 rounded-[2rem] border border-stone-200 bg-white/85 p-5 shadow-soft">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 font-bold text-white">
                  {index + 1}
                </div>
                <div>
                  <p className="text-lg font-bold text-stone-900">{step.title}</p>
                  <p className="mt-1 text-sm leading-7 text-stone-600">{step.text}</p>
                </div>
              </div>
            ))}
          </div>

          <PublicHeroPanel className="px-6 py-8 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Metode Bayar</p>
                <h3 className="mt-3 font-display text-4xl text-stone-900">Pilihan yang rapi dan mudah dibagikan</h3>
              </div>
              <Link to="/payment-methods" className="text-sm font-semibold text-brand-600">Lihat semua</Link>
            </div>
            <div className="mt-8">
              <PaymentMethodList methods={payments.slice(0, 4)} compact />
            </div>
          </PublicHeroPanel>
        </div>
      </section>

      <section className="container-app py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.95fr]">
          <div>
            <SectionTitle eyebrow="Ulasan" title="Suara pelanggan tetap jadi penguat utama" />
            <div className="mt-8 grid gap-4">
              {reviews.slice(0, 4).map((review, index) => (
                <div
                  key={review.id}
                  className="review-card rounded-[2rem] border border-stone-200 bg-white/90 p-6 shadow-soft"
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <RatingStars value={review.rating} />
                  <p className="mt-4 text-lg font-bold text-stone-900">{review.title}</p>
                  <p className="mt-2 text-sm leading-7 text-stone-600">{review.message}</p>
                  <p className="mt-4 text-xs uppercase tracking-[0.22em] text-stone-400">{review.user_name}</p>
                </div>
              ))}
            </div>
          </div>

          <PublicHeroPanel className="px-6 py-8 sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Workshop</p>
            <h3 className="mt-4 font-display text-4xl text-stone-900">Datang langsung juga bisa</h3>
            <p className="mt-4 text-sm leading-7 text-stone-600">
              Lokasi, kontak, dan link peta bisa langsung dibuka dari halaman ini agar calon pembeli tidak perlu mencari ke tempat lain.
            </p>
            {mergedSettings.location_embed_url ? (
              <div className="mt-6 overflow-hidden rounded-[2rem] border border-stone-200 bg-white">
                <iframe
                  title="Peta lokasi workshop"
                  src={mergedSettings.location_embed_url}
                  className="h-72 w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : null}
            <div className="mt-8 space-y-3 text-sm text-stone-600">
              <p>{mergedSettings.address}</p>
              <p>{mergedSettings.phone}</p>
              <p>{mergedSettings.email}</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {mergedSettings.location_url ? <a href={mergedSettings.location_url} target="_blank" rel="noreferrer" className="btn-primary">{mergedSettings.location_label || "Lihat lokasi"}</a> : null}
              <a href={waAskHref} target="_blank" rel="noreferrer" className="btn-secondary">Chat WA</a>
            </div>
          </PublicHeroPanel>
        </div>
      </section>

      {testimonials.length ? (
        <section className="container-app py-20">
          <SectionTitle
            eyebrow="Dokumentasi"
            title="Foto hasil dan kiriman pelanggan dibuat lebih hidup"
            description="Animasi masuk dibuat halus agar galeri terasa premium, bukan ramai berlebihan."
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {testimonials.map((item, index) => (
              <div
                key={item.id}
                className="gallery-card fade-up group overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-soft"
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <div className="overflow-hidden">
                  <img src={resolveMediaUrl(item.image_url)} alt={item.customer_name} className="h-72 w-full object-cover transition duration-700 group-hover:scale-110" />
                </div>
                <div className="p-5">
                  <p className="text-lg font-bold text-stone-900">{item.customer_name}</p>
                  {item.title ? <p className="mt-1 text-sm font-semibold text-brand-600">{item.title}</p> : null}
                  {item.message ? <p className="mt-3 text-sm leading-7 text-stone-600">{item.message}</p> : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export function CatalogPage() {
  const [data, setData] = useState({ categories: [], products: [], payment_methods: [] });
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const activeCategory = searchParams.get("category") || "all";

  useEffect(() => {
    apiFetch("/public/catalog")
      .then((result) => setData(result.data))
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(
    () => (activeCategory === "all" ? data.products : data.products.filter((product) => product.category_slug === activeCategory)),
    [activeCategory, data.products]
  );
  const paginatedProducts = usePaginatedItems(filteredProducts, 6);

  const setCategory = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value === "all") next.delete("category");
    else next.set("category", value);
    setSearchParams(next);
  };

  return (
    <div className="container-app py-16">
      <div className="relative overflow-hidden rounded-[2.5rem] border border-stone-200 bg-white/80 px-6 py-8 shadow-soft backdrop-blur sm:px-8 sm:py-10">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-brand-100 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-32 w-32 rounded-full bg-amber-100 blur-3xl" />
        <div className="relative">
          <SectionTitle
            eyebrow="Katalog"
            title="Produk dibuat jadi pusat perhatian"
            description="Teks dipadatkan, card diperjelas, dan animasi hover diperkuat supaya pengunjung langsung fokus ke model mebel."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <button className={`category-pill ${activeCategory === "all" ? "category-pill-active" : ""}`} onClick={() => setCategory("all")}>Semua</button>
            {data.categories.map((category) => (
              <button key={category.id} className={`category-pill ${activeCategory === category.slug ? "category-pill-active" : ""}`} onClick={() => setCategory(category.slug)}>
                {category.name}
              </button>
            ))}
          </div>
          <div className="mt-6 rounded-[1.75rem] border border-amber-200 bg-amber-50/90 px-5 py-4 text-sm leading-7 text-amber-900">
            Harga di website adalah harga awal. Detail akhir mengikuti ukuran, bahan, finishing, dan tingkat custom.
          </div>
        </div>
      </div>

      {loading ? <div className="mt-10 text-sm text-stone-500">Memuat katalog...</div> : null}

      {!loading && !filteredProducts.length ? (
        <div className="mt-10 rounded-[2rem] border border-dashed border-stone-300 bg-white p-8 text-center">
          <h3 className="text-2xl font-semibold text-stone-900">Katalog belum tampil</h3>
          <p className="mt-3 text-sm leading-7 text-stone-600">
            Biasanya ini terjadi karena data belum diisi kembali setelah migration atau seed.
          </p>
        </div>
      ) : null}

      <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {paginatedProducts.items.map((product, index) => (
          <div key={product.id} className="fade-up" style={{ animationDelay: `${index * 90}ms` }}>
            <ProductCard product={product} compact />
          </div>
        ))}
      </div>

      {filteredProducts.length ? (
        <div className="mt-10">
          <PaginationControls page={paginatedProducts.page} totalPages={paginatedProducts.totalPages} totalItems={paginatedProducts.totalItems} label="produk" onPageChange={paginatedProducts.setPage} />
        </div>
      ) : null}

      <section className="mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle eyebrow="Metode Bayar" title="Bayar" description="Singkat, jelas, dan mudah dipahami masyarakat." />
          <Link to="/payment-methods" className="text-sm font-semibold text-brand-600">Halaman metode bayar</Link>
        </div>
        <div className="mt-8">
          <PaymentMethodList methods={data.payment_methods.slice(0, 4)} />
        </div>
      </section>
    </div>
  );
}

export function ProductDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState({ rating: 5, title: "", message: "" });
  const [status, setStatus] = useState("");
  const [reviewImage, setReviewImage] = useState(null);

  useEffect(() => {
    apiFetch(`/public/products/${slug}`).then((result) => setDetail(result.data)).catch(() => null);
  }, [slug]);

  if (!detail) return <div className="container-app py-20">Memuat produk...</div>;

  const waText = buildWhatsAppLink(
    detail.product.store_phone,
    `Halo, saya tertarik dengan ${detail.product.name}. Saya ingin menyesuaikan ukuran, bahan, dan meminta kisaran harganya.`
  );

  const submitReview = async (event) => {
    event.preventDefault();
    try {
      let reviewImageUrl = "";
      if (reviewImage) {
        const uploadForm = new FormData();
        uploadForm.append("image", reviewImage);
        const uploadResult = await apiForm("/admin/uploads/image", uploadForm);
        reviewImageUrl = uploadResult.data.image_url;
      }
      await apiFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({ ...form, product_id: detail.product.id, image_url: reviewImageUrl }),
      });
      setStatus("Ulasan berhasil dikirim dan akan ditinjau admin.");
      setForm({ rating: 5, title: "", message: "" });
      setReviewImage(null);
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <div className="container-app py-16">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="overflow-hidden rounded-[2.5rem] border border-stone-200 bg-white shadow-soft">
          <img src={resolveMediaUrl(detail.product.image_url)} alt={detail.product.name} className="h-[340px] w-full object-cover sm:h-[460px] lg:h-[560px]" />
        </div>
        <div>
          <p className="badge">{detail.product.category_name}</p>
          <h1 className="mt-4 font-display text-4xl text-stone-900 sm:text-5xl">{detail.product.name}</h1>
          <div className="mt-4">
            <RatingStars value={detail.product.average_rating} count={Number(detail.product.review_count)} />
          </div>
          <p className="mt-5 text-lg leading-8 text-stone-600">{detail.product.description}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="card p-5">
              <p className="text-sm text-stone-500">Material</p>
              <p className="mt-1 font-semibold text-stone-900">{detail.product.material}</p>
            </div>
            <div className="card p-5">
              <p className="text-sm text-stone-500">Dimensi contoh</p>
              <p className="mt-1 font-semibold text-stone-900">{detail.product.dimensions}</p>
            </div>
          </div>
          <div className="mt-8 rounded-[2rem] bg-brand-900 p-6 text-white shadow-[0_28px_80px_rgba(33,18,8,0.26)]">
            <p className="text-sm text-brand-100">Harga dimulai dari</p>
            <p className="mt-2 text-4xl font-bold">{formatCurrency(detail.product.price_from)}</p>
            <p className="mt-3 text-sm leading-6 text-brand-50">
              Harga ini belum final. Silakan konsultasi untuk menyesuaikan model, ukuran, bahan, finishing, dan kebutuhan ruang.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={waText} target="_blank" rel="noreferrer" className="btn-primary bg-white text-brand-700 hover:bg-brand-100">
                Tanya detail via WA
              </a>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <SectionTitle eyebrow="Ulasan Pelanggan" title="Review yang sudah disetujui admin" />
          <div className="mt-8 space-y-4">
            {detail.reviews.map((review) => (
              <div key={review.id} className="card p-6">
                <RatingStars value={review.rating} />
                <p className="mt-2 font-semibold text-stone-900">{review.title}</p>
                <p className="mt-2 text-stone-600">{review.message}</p>
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-stone-400">{review.user_name}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-8">
          <div className="card p-8">
            <SectionTitle eyebrow="Tulis Ulasan" title="Masuk dulu untuk berbagi pengalaman" />
            {!user ? (
              <div className="mt-6 rounded-2xl bg-stone-100 p-5 text-sm text-stone-600">
                Silakan <Link to="/login" className="font-semibold text-brand-600">masuk</Link> atau <Link to="/register" className="font-semibold text-brand-600">buat akun</Link> untuk menulis ulasan.
              </div>
            ) : (
              <form className="mt-6 space-y-4" onSubmit={submitReview}>
                <select className="input" value={form.rating} onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}>
                  {[5, 4, 3, 2, 1].map((item) => <option key={item} value={item}>{item} Bintang</option>)}
                </select>
                <input className="input" placeholder="Judul ulasan" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
                <textarea className="textarea" placeholder="Ceritakan pengalaman Anda" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
                <input className="block w-full text-sm" type="file" accept="image/*" onChange={(event) => setReviewImage(event.target.files?.[0] || null)} />
                {status ? <p className="text-sm text-brand-600">{status}</p> : null}
                <button className="btn-primary" type="submit">Kirim ulasan</button>
              </form>
            )}
          </div>
          <div className="glass-card p-8">
            <p className="badge">Metode Bayar</p>
            <div className="mt-6">
              <PaymentMethodList methods={detail.payment_methods} compact />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function AboutPage() {
  const outlet = useOutletContext();
  const [aboutData, setAboutData] = useState({ settings: outlet.settings || {}, sections: [] });

  useEffect(() => {
    apiFetch("/public/about").then((result) => setAboutData(result.data)).catch(() => null);
  }, []);

  const settings = aboutData.settings || outlet.settings || {};

  return (
    <div className="container-app py-16">
      <SectionTitle
        eyebrow="Tentang Kami"
        title={settings?.about_title || "Mebel jati murni untuk rumah yang ingin tampil hangat dan tahan lama"}
        description={settings?.about_description || "Kami fokus pada pengerjaan yang rapi, material yang kuat, dan penyesuaian desain agar cocok dengan kebutuhan ruang."}
      />
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {aboutData.sections.map((section, index) => (
          <div key={section.id} className="card fade-up overflow-hidden" style={{ animationDelay: `${index * 120}ms` }}>
            {section.image_url ? <img src={resolveMediaUrl(section.image_url)} alt={section.title} className="h-56 w-full object-cover" /> : null}
            <div className="p-6">
              <h3 className="text-2xl font-bold text-stone-900">{section.title}</h3>
              <p className="mt-3 text-sm leading-7 text-stone-600">{section.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PaymentMethodsPage() {
  const outlet = useOutletContext();
  const [data, setData] = useState({ payment_methods: [], site_name: "" });
  const paginatedMethods = usePaginatedItems(data.payment_methods, 6);

  useEffect(() => {
    apiFetch("/public/settings").then((result) => setData(result.data)).catch(() => null);
  }, []);

  return (
    <div className="container-app py-16">
      <div className="relative overflow-hidden rounded-[2.5rem] border border-stone-200 bg-white/85 px-6 py-8 shadow-soft backdrop-blur sm:px-8 sm:py-10">
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_center,rgba(141,95,48,0.14),transparent_58%)]" />
        <div className="relative">
          <SectionTitle
            eyebrow="Metode Bayar"
            title="Bayar"
            description={`Daftar metode pembayaran ${data.site_name || outlet.settings?.site_name || "Mebel Jati Bintang"} dibuat singkat, padat, dan jelas.`}
          />
          <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-600">
            Informasi ini membantu masyarakat melihat pilihan transfer atau QR yang tersedia sebelum melanjutkan konfirmasi pesanan.
          </p>
        </div>
      </div>

      <div className="mt-10">
        <PaymentMethodList methods={paginatedMethods.items} showcase />
      </div>

      {data.payment_methods.length ? (
        <div className="mt-10">
          <PaginationControls page={paginatedMethods.page} totalPages={paginatedMethods.totalPages} totalItems={paginatedMethods.totalItems} label="metode" onPageChange={paginatedMethods.setPage} />
        </div>
      ) : null}
    </div>
  );
}

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="container-app py-16">
      <div className="mx-auto max-w-xl glass-card p-8">
        <h1 className="font-display text-5xl text-stone-900">{title}</h1>
        <p className="mt-3 text-stone-600">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ phone: "", password: "" });
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    try {
      const result = await login(form);
      navigate(result.data.user.role === "admin" ? "/admin" : "/account");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthShell title="Masuk" subtitle="Masuk untuk menulis ulasan atau mengelola katalog jika Anda admin.">
      <form className="space-y-4" onSubmit={submit}>
        <input className="input" placeholder="No. HP" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input className="input" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="btn-primary w-full" type="submit">Masuk</button>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ phone: "", password: "", name: "", address: "", district: "", regency: "", province: "" });
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    try {
      await register(form);
      navigate("/account");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthShell title="Buat Akun" subtitle="Dengan akun, Anda bisa menulis ulasan dan menyimpan identitas dasar.">
      <form className="space-y-4" onSubmit={submit}>
        {[
          ["name", "Nama lengkap"],
          ["phone", "No. HP"],
          ["password", "Password", "password"],
          ["address", "Alamat"],
          ["district", "Kecamatan"],
          ["regency", "Kabupaten"],
          ["province", "Provinsi"],
        ].map(([key, placeholder, type]) => <input key={key} className="input" type={type || "text"} placeholder={placeholder} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="btn-primary w-full" type="submit">Daftar</button>
      </form>
    </AuthShell>
  );
}

export function AccountPage() {
  const { user } = useAuth();
  return (
    <div className="container-app py-16">
      <SectionTitle eyebrow="Akun Saya" title={`Halo, ${user?.name}`} description="Area ini bisa jadi dasar untuk pengembangan fitur lanjutan seperti histori pertanyaan, wishlist, atau pesanan." />
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <p className="text-sm text-stone-500">No. HP</p>
          <p className="mt-1 font-semibold text-stone-900">{user?.phone}</p>
          <p className="mt-5 text-sm text-stone-500">Alamat</p>
          <p className="mt-1 text-stone-700">{user?.address}, {user?.district}, {user?.regency}, {user?.province}</p>
        </div>
        <div className="card p-6">
          <p className="font-semibold text-stone-900">Hak akses</p>
          <p className="mt-2 text-sm leading-7 text-stone-600">User bisa menulis ulasan. Admin bisa mengelola kategori, katalog, ulasan, metode pembayaran, dan pengaturan website.</p>
        </div>
      </div>
    </div>
  );
}

export function AdminLayout() {
  const { logout, user } = useAuth();

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fbf7f1_0%,#f5f5f4_100%)]">
      <div className="grid min-h-screen lg:grid-cols-[320px_1fr]">
        <aside className="relative overflow-hidden bg-brand-900 px-4 py-6 text-white lg:px-6 lg:py-8">
          <div className="absolute -left-10 top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-8 right-0 h-40 w-40 rounded-full bg-amber-300/10 blur-3xl" />
          <div className="relative">
            <p className="font-display text-3xl lg:text-4xl">Admin Panel</p>
            <p className="mt-2 text-sm text-brand-100">{user?.name}</p>
            <div className="mt-6 rounded-[2rem] border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-brand-100">Kontrol Cepat</p>
              <p className="mt-2 text-sm leading-7 text-brand-50">
                Dashboard baru dibuat lebih visual supaya ringkasan toko, ulasan, dan pembayaran lebih cepat dibaca.
              </p>
            </div>
            <nav className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:mt-10 lg:block lg:space-y-2 lg:overflow-visible">
              {[
                ["/admin", "Dashboard"],
                ["/admin/categories", "Kategori"],
                ["/admin/products", "Katalog"],
                ["/admin/reviews", "Ulasan"],
                ["/admin/testimonials", "Testimoni"],
                ["/admin/settings", "Pengaturan"],
                ["/admin/about-sections", "Tentang"],
                ["/admin/payment-methods", "Pembayaran"],
              ].map(([to, label]) => (
                <NavLink
                  key={to}
                  end={to === "/admin"}
                  to={to}
                  className={({ isActive }) => `block whitespace-nowrap rounded-[1.4rem] px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-white text-brand-700 shadow-lg" : "text-brand-100 hover:bg-white/10"}`}
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-6 grid gap-3 lg:mt-10">
              <Link to="/" className="btn-secondary w-full border-brand-400 text-white hover:bg-brand-800">Lihat website</Link>
              <button onClick={logout} className="btn-secondary w-full border-brand-400 text-white hover:bg-brand-800">Keluar</button>
            </div>
          </div>
        </aside>
        <main className="p-4 sm:p-6 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function useAdminResource(path) {
  const [rows, setRows] = useState([]);
  const load = () => apiFetch(path).then((result) => setRows(result.data));

  useEffect(() => {
    load().catch(() => null);
  }, [path]);

  return { rows, reload: load };
}

function DashboardStatCard({ item, index }) {
  return (
    <div className={`dashboard-card relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${DASHBOARD_CARD_COLORS[index % DASHBOARD_CARD_COLORS.length]} p-[1px] shadow-[0_30px_80px_rgba(33,18,8,0.16)]`}>
      <div className="h-full rounded-[calc(2rem-1px)] bg-white/92 p-6 backdrop-blur">
        <p className="text-sm uppercase tracking-[0.22em] text-stone-500">{item.label}</p>
        <div className="mt-4 flex items-end justify-between gap-4">
          <p className="text-4xl font-bold text-stone-950">{item.value}</p>
          <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${DASHBOARD_CARD_COLORS[index % DASHBOARD_CARD_COLORS.length]} opacity-90`} />
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const [data, setData] = useState({
    summary: [],
    latest_reviews: [],
    featured_products: [],
    payment_methods: [],
    testimonials: [],
  });

  useEffect(() => {
    apiFetch("/admin/dashboard").then((result) => setData(result.data)).catch(() => null);
  }, []);

  const mainSummary = data.summary.filter((item) => item.label !== "Metode bayar");
  const reviewPage = usePaginatedItems(data.latest_reviews, 3);
  const productPage = usePaginatedItems(data.featured_products, 3);
  const paymentPage = usePaginatedItems(data.payment_methods, 4);

  const summaryBarOption = useMemo(() => ({
    animationDuration: 900,
    grid: { top: 24, left: 8, right: 8, bottom: 36, containLabel: true },
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: {
      type: "category",
      axisTick: { show: false },
      axisLine: { lineStyle: { color: "#d6d3d1" } },
      axisLabel: { color: "#57534e", interval: 0, rotate: 16 },
      data: mainSummary.map((item) => item.label),
    },
    yAxis: {
      type: "value",
      splitLine: { lineStyle: { color: "rgba(120,113,108,0.12)" } },
      axisLabel: { color: "#78716c" },
    },
    series: [{
      type: "bar",
      barWidth: "52%",
      itemStyle: {
        borderRadius: [12, 12, 0, 0],
        color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: "#8d5f30" },
          { offset: 1, color: "#d6a86d" },
        ]),
      },
      data: mainSummary.map((item) => Number(item.value || 0)),
    }],
  }), [mainSummary]);

  const compositionOption = useMemo(() => {
    const visualMap = {
      Kategori: "#8d5f30",
      Produk: "#d6a86d",
      User: "#2b5d50",
      "Ulasan pending": "#d97706",
      "Testimoni foto": "#a855f7",
    };

    return {
      animationDuration: 900,
      tooltip: { trigger: "item" },
      legend: { bottom: 0, textStyle: { color: "#57534e" } },
      series: [{
        type: "pie",
        radius: ["52%", "74%"],
        center: ["50%", "45%"],
        itemStyle: { borderColor: "#fffaf5", borderWidth: 4 },
        label: { color: "#44403c", formatter: "{b}" },
        data: mainSummary.filter((item) => item.label !== "Rata-rata bintang").map((item) => ({
          name: item.label,
          value: Number(item.value || 0),
          itemStyle: { color: visualMap[item.label] || "#8d5f30" },
        })),
      }],
    };
  }, [mainSummary]);

  return (
    <div className="space-y-10">
      <div className="rounded-[2.5rem] border border-stone-200 bg-white/80 p-6 shadow-soft backdrop-blur sm:p-8">
        <SectionTitle
          eyebrow="Dashboard"
          title="Kontrol toko dibuat total lebih visual"
          description="Ringkasan, grafik, dan daftar aktivitas dipisah lebih rapi supaya admin cepat membaca kondisi toko tanpa tenggelam di teks."
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {data.summary.map((item, index) => <DashboardStatCard key={item.label} item={item} index={index} />)}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {typeof window !== "undefined" && window.echarts ? (
          <>
            <EChartCard title="Grafik Ringkasan" subtitle="Perbandingan angka utama toko" option={summaryBarOption} />
            <EChartCard title="Komposisi Aktivitas" subtitle="Gambaran cepat area yang sedang aktif" option={compositionOption} />
          </>
        ) : (
          <div className="card p-6 text-sm text-stone-500">Library chart belum termuat.</div>
        )}
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="card p-6">
          <AdminSectionShell title="Ulasan terbaru" description="Pantau review terbaru dan lihat mana yang masih menunggu persetujuan." aside={<Link to="/admin/reviews" className="text-sm font-semibold text-brand-600">Buka semua ulasan</Link>}>
            <div className="space-y-4">
              {reviewPage.items.map((row) => (
                <div key={row.id} className="rounded-[1.75rem] border border-stone-200 bg-stone-50/80 p-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-semibold text-stone-900">{row.title}</p>
                    <span className="badge">{row.product_name}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${row.is_approved ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{row.is_approved ? "Tayang" : "Menunggu"}</span>
                  </div>
                  <p className="mt-2 text-sm text-stone-600">{row.user_name}</p>
                  <div className="mt-3"><RatingStars value={row.rating} muted /></div>
                </div>
              ))}
            </div>
            <PaginationControls page={reviewPage.page} totalPages={reviewPage.totalPages} totalItems={reviewPage.totalItems} label="ulasan" onPageChange={reviewPage.setPage} compact />
          </AdminSectionShell>
        </div>

        <div className="space-y-8">
          <div className="card p-6">
            <AdminSectionShell title="Produk unggulan" description="Produk yang paling menonjol di katalog publik.">
              <div className="space-y-4">
                {productPage.items.map((product) => (
                  <div key={product.id} className="flex gap-4 rounded-[1.75rem] border border-stone-200 bg-stone-50/80 p-4">
                    <img src={resolveMediaUrl(product.image_url)} alt={product.name} className="h-20 w-20 rounded-2xl object-cover" />
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900">{product.name}</p>
                      <p className="mt-1 text-sm text-stone-500">{product.category_name}</p>
                      <div className="mt-2"><RatingStars value={product.average_rating} count={Number(product.review_count)} muted /></div>
                    </div>
                  </div>
                ))}
              </div>
              <PaginationControls page={productPage.page} totalPages={productPage.totalPages} totalItems={productPage.totalItems} label="produk" onPageChange={productPage.setPage} compact />
            </AdminSectionShell>
          </div>

          <div className="card p-6">
            <AdminSectionShell title="Metode bayar aktif" description="Pilihan pembayaran yang sedang tampil di website.">
              <PaymentMethodList methods={paymentPage.items} compact />
              <PaginationControls page={paymentPage.page} totalPages={paymentPage.totalPages} totalItems={paymentPage.totalItems} label="metode" onPageChange={paymentPage.setPage} compact />
            </AdminSectionShell>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminCategoriesPage() {
  const { rows, reload } = useAdminResource("/admin/categories");
  const [form, setForm] = useState({ name: "", description: "", sort_order: 0 });
  const [editingId, setEditingId] = useState(null);
  const paginatedRows = usePaginatedItems(rows, 6);

  const submit = async (event) => {
    event.preventDefault();
    if (editingId) await apiFetch(`/admin/categories/${editingId}`, { method: "PUT", body: JSON.stringify(form) });
    else await apiFetch("/admin/categories", { method: "POST", body: JSON.stringify(form) });
    setForm({ name: "", description: "", sort_order: 0 });
    setEditingId(null);
    reload();
  };

  const removeItem = async (id) => {
    await apiFetch(`/admin/categories/${id}`, { method: "DELETE" });
    reload();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="card p-6">
        <AdminSectionShell title="Tambah kategori" description="Kelompokkan katalog agar pengunjung lebih cepat menemukan jenis mebel yang dicari.">
          <form className="space-y-4" onSubmit={submit}>
            <input className="input" placeholder="Nama kategori" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <textarea className="textarea" placeholder="Deskripsi singkat" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input className="input" type="number" placeholder="Urutan" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" type="submit">{editingId ? "Update kategori" : "Simpan kategori"}</button>
              {editingId ? <button type="button" className="btn-secondary" onClick={() => { setEditingId(null); setForm({ name: "", description: "", sort_order: 0 }); }}>Batal</button> : null}
            </div>
          </form>
        </AdminSectionShell>
      </div>

      <div className="card p-6">
        <AdminSectionShell title="Daftar kategori" description="Semua kategori admin sekarang dilengkapi pagination yang lebih nyaman dilihat.">
          <div className="space-y-4">
            {paginatedRows.items.map((row) => (
              <div key={row.id} className="rounded-[1.75rem] border border-stone-200 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-stone-900">{row.name}</p>
                    <p className="mt-1 text-sm text-stone-600">{row.description}</p>
                  </div>
                  <div className="flex gap-3">
                    <button className="text-sm font-semibold text-brand-600" onClick={() => { setEditingId(row.id); setForm({ name: row.name, description: row.description, sort_order: row.sort_order || 0 }); }}>Edit</button>
                    <button className="text-sm font-semibold text-red-600" onClick={() => removeItem(row.id)}>Hapus</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <PaginationControls page={paginatedRows.page} totalPages={paginatedRows.totalPages} totalItems={paginatedRows.totalItems} label="kategori" onPageChange={paginatedRows.setPage} />
        </AdminSectionShell>
      </div>
    </div>
  );
}

export function AdminProductsPage() {
  const { rows, reload } = useAdminResource("/admin/products");
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ category_id: "", name: "", short_description: "", description: "", material: "", dimensions: "", price_from: "", image_url: "", is_featured: true, is_published: true, sort_order: 0 });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const paginatedRows = usePaginatedItems(rows, 4);

  useEffect(() => {
    apiFetch("/admin/categories").then((result) => setCategories(result.data)).catch(() => null);
  }, []);

  const resetForm = () => {
    setForm({ category_id: "", name: "", short_description: "", description: "", material: "", dimensions: "", price_from: "", image_url: "", is_featured: true, is_published: true, sort_order: 0 });
    setImageFile(null);
    setEditingId(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    let imageUrl = form.image_url;
    try {
      if (imageFile) {
        setUploading(true);
        const uploadForm = new FormData();
        uploadForm.append("image", imageFile);
        const uploadResult = await apiForm("/admin/uploads/image", uploadForm);
        imageUrl = uploadResult.data.image_url;
      }
      await apiFetch(editingId ? `/admin/products/${editingId}` : "/admin/products", { method: editingId ? "PUT" : "POST", body: JSON.stringify({ ...form, image_url: imageUrl }) });
    } finally {
      setUploading(false);
    }
    resetForm();
    reload();
  };

  const removeItem = async (id) => {
    await apiFetch(`/admin/products/${id}`, { method: "DELETE" });
    reload();
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[0.92fr_1.08fr]">
      <div className="card p-6">
        <AdminSectionShell title="Tambah katalog" description="Produk katalog diposisikan sebagai contoh model, jadi copy sebaiknya mengundang konsultasi.">
          <form className="space-y-4" onSubmit={submit}>
            <select className="input" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}>
              <option value="">Pilih kategori</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            {[
              ["name", "Nama produk"],
              ["short_description", "Deskripsi singkat"],
              ["description", "Deskripsi lengkap"],
              ["material", "Material"],
              ["dimensions", "Dimensi contoh"],
              ["price_from", "Harga dimulai dari"],
              ["sort_order", "Urutan"],
            ].map(([key, label]) => key === "description" ? <textarea key={key} className="textarea" placeholder={label} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /> : <input key={key} className="input" placeholder={label} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}
            <div className="rounded-3xl border border-stone-200 bg-stone-50 p-4">
              <p className="text-sm font-semibold text-stone-800">Gambar produk</p>
              <p className="mt-1 text-xs leading-6 text-stone-500">Semua tombol konsultasi memakai nomor toko dari pengaturan, jadi admin cukup fokus ke kualitas foto produk.</p>
              <input className="mt-4 block w-full text-sm" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </div>
            <label className="flex items-center gap-3 text-sm text-stone-700"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />Tampilkan sebagai produk unggulan</label>
            <label className="flex items-center gap-3 text-sm text-stone-700"><input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />Tampilkan di website</label>
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" type="submit">{uploading ? "Mengunggah..." : editingId ? "Update produk" : "Simpan produk"}</button>
              {editingId ? <button type="button" className="btn-secondary" onClick={resetForm}>Batal</button> : null}
            </div>
          </form>
        </AdminSectionShell>
      </div>

      <div className="card p-6">
        <AdminSectionShell title="Daftar produk" description="Daftar katalog admin sekarang dipaginasi per kartu agar lebih ringan dipantau.">
          <div className="grid gap-4 sm:grid-cols-2">
            {paginatedRows.items.map((row) => (
              <div key={row.id} className="rounded-3xl border border-stone-200 p-4">
                <img src={resolveMediaUrl(row.image_url)} alt={row.name} className="h-44 w-full rounded-2xl object-cover" />
                <div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-stone-900">{row.name}</p>
                      <p className="mt-1 text-sm text-stone-500">{row.category_name}</p>
                    </div>
                    <div className="flex gap-3">
                      <button className="text-sm font-semibold text-brand-600" onClick={() => { setEditingId(row.id); setImageFile(null); setForm({ category_id: row.category_id, name: row.name, short_description: row.short_description, description: row.description, material: row.material, dimensions: row.dimensions, price_from: row.price_from, image_url: row.image_url, is_featured: row.is_featured, is_published: row.is_published, sort_order: row.sort_order || 0 }); }}>Edit</button>
                      <button className="text-sm font-semibold text-red-600" onClick={() => removeItem(row.id)}>Hapus</button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-stone-600">{row.short_description}</p>
                  <div className="mt-3"><RatingStars value={row.average_rating} count={Number(row.review_count)} muted /></div>
                  <p className="mt-3 text-sm font-semibold text-brand-600">Harga dimulai dari {formatCurrency(row.price_from)}</p>
                </div>
              </div>
            ))}
          </div>
          <PaginationControls page={paginatedRows.page} totalPages={paginatedRows.totalPages} totalItems={paginatedRows.totalItems} label="produk" onPageChange={paginatedRows.setPage} />
        </AdminSectionShell>
      </div>
    </div>
  );
}

export function AdminReviewsPage() {
  const { rows, reload } = useAdminResource("/admin/reviews");
  const paginatedRows = usePaginatedItems(rows, 5);

  const approve = async (id, isApproved) => {
    await apiFetch(`/admin/reviews/${id}`, { method: "PATCH", body: JSON.stringify({ is_approved: isApproved }) });
    reload();
  };

  const removeItem = async (id) => {
    await apiFetch(`/admin/reviews/${id}`, { method: "DELETE" });
    reload();
  };

  return (
    <div className="card p-6">
      <AdminSectionShell title="Kelola ulasan" description="Semua ulasan admin sekarang tampil dengan pagination yang lebih bersih dan nyaman dibaca.">
        <div className="space-y-4">
          {paginatedRows.items.map((row) => (
            <div key={row.id} className="rounded-[1.75rem] border border-stone-200 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-semibold text-stone-900">{row.title}</p>
                <span className="badge">{row.product_name}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${row.is_approved ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{row.is_approved ? "Tayang" : "Menunggu"}</span>
              </div>
              <div className="mt-3"><RatingStars value={row.rating} muted /></div>
              <p className="mt-3 text-sm text-stone-600">{row.message}</p>
              <p className="mt-3 text-xs uppercase tracking-[0.2em] text-stone-400">{row.user_name}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="btn-primary py-2" onClick={() => approve(row.id, true)}>Tampilkan</button>
                <button className="btn-secondary py-2" onClick={() => approve(row.id, false)}>Jadikan pending</button>
                <button className="text-sm font-semibold text-red-600" onClick={() => removeItem(row.id)}>Hapus</button>
              </div>
            </div>
          ))}
        </div>
        <PaginationControls page={paginatedRows.page} totalPages={paginatedRows.totalPages} totalItems={paginatedRows.totalItems} label="ulasan" onPageChange={paginatedRows.setPage} />
      </AdminSectionShell>
    </div>
  );
}

export function AdminSettingsPage() {
  const [form, setForm] = useState({ site_name: "", hero_tagline: "", hero_description: "", about_title: "", about_description: "", phone: "", email: "", address: "", location_label: "", location_url: "", location_embed_url: "" });

  useEffect(() => {
    apiFetch("/admin/settings").then((result) => setForm(result.data)).catch(() => null);
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    await apiFetch("/admin/settings", { method: "PUT", body: JSON.stringify(form) });
  };

  return (
    <div className="card p-6">
      <AdminSectionShell title="Pengaturan toko" description="Teks utama, kontak, dan tautan lokasi bisa diubah dari sini.">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
          {[
            ["site_name", "Nama situs"],
            ["hero_tagline", "Tagline utama"],
            ["hero_description", "Deskripsi hero"],
            ["about_title", "Judul about"],
            ["about_description", "Deskripsi about"],
            ["phone", "No. WhatsApp"],
            ["email", "Email"],
            ["address", "Alamat"],
            ["location_label", "Label tombol lokasi"],
            ["location_url", "Link lokasi"],
            ["location_embed_url", "Link embed peta"],
          ].map(([key, label]) => key.includes("description") ? <textarea key={key} className="textarea" placeholder={label} value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /> : <input key={key} className="input" placeholder={label} value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}
          <div className="md:col-span-2"><button className="btn-primary" type="submit">Simpan pengaturan</button></div>
        </form>
      </AdminSectionShell>
    </div>
  );
}

export function AdminPaymentMethodsPage() {
  const { rows, reload } = useAdminResource("/admin/payment-methods");
  const [form, setForm] = useState({ name: "", account_name: "", account_number: "", image_url: "", notes: "", sort_order: 0, is_active: true });
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const paginatedRows = usePaginatedItems(rows, 6);

  const resetForm = () => {
    setForm({ name: "", account_name: "", account_number: "", image_url: "", notes: "", sort_order: 0, is_active: true });
    setEditingId(null);
    setImageFile(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    let imageUrl = form.image_url;
    if (imageFile) {
      const uploadForm = new FormData();
      uploadForm.append("image", imageFile);
      const uploadResult = await apiForm("/admin/uploads/image", uploadForm);
      imageUrl = uploadResult.data.image_url;
    }
    await apiFetch(editingId ? `/admin/payment-methods/${editingId}` : "/admin/payment-methods", { method: editingId ? "PUT" : "POST", body: JSON.stringify({ ...form, image_url: imageUrl }) });
    resetForm();
    reload();
  };

  const removeItem = async (id) => {
    await apiFetch(`/admin/payment-methods/${id}`, { method: "DELETE" });
    reload();
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
      <div className="card p-6">
        <AdminSectionShell title="Tambah metode pembayaran" description="Simpan logo dan info pembayaran seperti QRIS, transfer bank, dan e-wallet.">
          <form className="space-y-4" onSubmit={submit}>
            {[
              ["name", "Nama metode"],
              ["account_name", "Nama akun"],
              ["account_number", "Nomor akun"],
              ["notes", "Catatan singkat"],
              ["sort_order", "Urutan"],
            ].map(([key, label]) => <input key={key} className="input" placeholder={label} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}
            <input className="block w-full text-sm" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            <label className="flex items-center gap-3 text-sm text-stone-700"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />Aktif ditampilkan</label>
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" type="submit">{editingId ? "Update metode pembayaran" : "Simpan metode pembayaran"}</button>
              {editingId ? <button type="button" className="btn-secondary" onClick={resetForm}>Batal</button> : null}
            </div>
          </form>
        </AdminSectionShell>
      </div>

      <div className="card p-6">
        <AdminSectionShell title="Daftar metode pembayaran" description="Daftar metode kini dipaginasi supaya admin lebih enak saat mengelola banyak rekening atau QR.">
          <div className="space-y-4">
            {paginatedRows.items.map((row) => (
              <div key={row.id} className="rounded-[1.75rem] border border-stone-200 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-4">
                    <img src={resolveMediaUrl(row.image_url)} alt={row.name} className="h-14 w-14 rounded-2xl border border-stone-200 object-contain p-2" />
                    <div>
                      <p className="font-semibold text-stone-900">{row.name}</p>
                      <p className="text-sm text-stone-500">{row.account_number}</p>
                      <p className="mt-1 text-sm text-stone-600">{row.notes}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button className="text-sm font-semibold text-brand-600" onClick={() => { setEditingId(row.id); setImageFile(null); setForm({ name: row.name, account_name: row.account_name, account_number: row.account_number, image_url: row.image_url, notes: row.notes, sort_order: row.sort_order || 0, is_active: row.is_active }); }}>Edit</button>
                    <button className="text-sm font-semibold text-red-600" onClick={() => removeItem(row.id)}>Hapus</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <PaginationControls page={paginatedRows.page} totalPages={paginatedRows.totalPages} totalItems={paginatedRows.totalItems} label="metode" onPageChange={paginatedRows.setPage} />
        </AdminSectionShell>
      </div>
    </div>
  );
}

export function AdminTestimonialsPage() {
  const { rows, reload } = useAdminResource("/admin/testimonials");
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({ customer_name: "", title: "", message: "", image_url: "", sort_order: 0, is_published: true });
  const paginatedRows = usePaginatedItems(rows, 4);

  const resetForm = () => {
    setForm({ customer_name: "", title: "", message: "", image_url: "", sort_order: 0, is_published: true });
    setEditingId(null);
    setImageFile(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    let imageUrl = form.image_url;
    if (imageFile) {
      const uploadForm = new FormData();
      uploadForm.append("image", imageFile);
      const uploadResult = await apiForm("/admin/uploads/image", uploadForm);
      imageUrl = uploadResult.data.image_url;
    }
    await apiFetch(editingId ? `/admin/testimonials/${editingId}` : "/admin/testimonials", {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify({ ...form, image_url: imageUrl }),
    });
    resetForm();
    reload();
  };

  const removeItem = async (id) => {
    await apiFetch(`/admin/testimonials/${id}`, { method: "DELETE" });
    reload();
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
      <div className="card p-6">
        <AdminSectionShell title="Kelola testimoni foto" description="Upload bukti visual hasil jadi atau kiriman pelanggan.">
          <form className="space-y-4" onSubmit={submit}>
            {[
              ["customer_name", "Nama pelanggan"],
              ["title", "Judul singkat"],
              ["message", "Keterangan"],
              ["sort_order", "Urutan"],
            ].map(([key, label]) => <input key={key} className="input" placeholder={label} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}
            <input className="block w-full text-sm" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            <label className="flex items-center gap-3 text-sm text-stone-700"><input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />Tampilkan di website</label>
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" type="submit">{editingId ? "Update testimoni" : "Simpan testimoni"}</button>
              {editingId ? <button type="button" className="btn-secondary" onClick={resetForm}>Batal</button> : null}
            </div>
          </form>
        </AdminSectionShell>
      </div>

      <div className="card p-6">
        <AdminSectionShell title="Daftar testimoni foto" description="List testimoni sekarang dibuat lebih ringan dengan pagination kartu.">
          <div className="grid gap-4 sm:grid-cols-2">
            {paginatedRows.items.map((row) => (
              <div key={row.id} className="rounded-3xl border border-stone-200 p-4">
                <img src={resolveMediaUrl(row.image_url)} alt={row.customer_name} className="h-44 w-full rounded-2xl object-cover" />
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-stone-900">{row.customer_name}</p>
                    <p className="mt-1 text-sm text-stone-500">{row.title}</p>
                  </div>
                  <div className="flex gap-3">
                    <button className="text-sm font-semibold text-brand-600" onClick={() => { setEditingId(row.id); setImageFile(null); setForm({ customer_name: row.customer_name, title: row.title, message: row.message, image_url: row.image_url, sort_order: row.sort_order || 0, is_published: row.is_published }); }}>Edit</button>
                    <button className="text-sm font-semibold text-red-600" onClick={() => removeItem(row.id)}>Hapus</button>
                  </div>
                </div>
                <p className="mt-3 text-sm text-stone-600">{row.message}</p>
              </div>
            ))}
          </div>
          <PaginationControls page={paginatedRows.page} totalPages={paginatedRows.totalPages} totalItems={paginatedRows.totalItems} label="testimoni" onPageChange={paginatedRows.setPage} />
        </AdminSectionShell>
      </div>
    </div>
  );
}

export function AdminAboutSectionsPage() {
  const { rows, reload } = useAdminResource("/admin/about-sections");
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", image_url: "", sort_order: 0, is_published: true });
  const paginatedRows = usePaginatedItems(rows, 4);

  const resetForm = () => {
    setForm({ title: "", description: "", image_url: "", sort_order: 0, is_published: true });
    setEditingId(null);
    setImageFile(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    let imageUrl = form.image_url;
    if (imageFile) {
      const uploadForm = new FormData();
      uploadForm.append("image", imageFile);
      const uploadResult = await apiForm("/admin/uploads/image", uploadForm);
      imageUrl = uploadResult.data.image_url;
    }
    await apiFetch(editingId ? `/admin/about-sections/${editingId}` : "/admin/about-sections", {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify({ ...form, image_url: imageUrl }),
    });
    resetForm();
    reload();
  };

  const removeItem = async (id) => {
    await apiFetch(`/admin/about-sections/${id}`, { method: "DELETE" });
    reload();
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
      <div className="card p-6">
        <AdminSectionShell title="Section tentang" description="Tambahkan blok visual dan cerita agar halaman tentang lebih kaya.">
          <form className="space-y-4" onSubmit={submit}>
            <input className="input" placeholder="Judul section" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <textarea className="textarea" placeholder="Deskripsi" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input className="input" placeholder="Urutan" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
            <input className="block w-full text-sm" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            <label className="flex items-center gap-3 text-sm text-stone-700"><input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />Tampilkan di website</label>
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" type="submit">{editingId ? "Update section" : "Simpan section"}</button>
              {editingId ? <button type="button" className="btn-secondary" onClick={resetForm}>Batal</button> : null}
            </div>
          </form>
        </AdminSectionShell>
      </div>

      <div className="card p-6">
        <AdminSectionShell title="Daftar section tentang" description="Daftar section sekarang dipaginasi agar lebih enak saat isinya makin banyak.">
          <div className="grid gap-4 sm:grid-cols-2">
            {paginatedRows.items.map((row) => (
              <div key={row.id} className="rounded-3xl border border-stone-200 p-4">
                {row.image_url ? <img src={resolveMediaUrl(row.image_url)} alt={row.title} className="h-44 w-full rounded-2xl object-cover" /> : null}
                <div className="mt-4 flex items-start justify-between gap-3">
                  <p className="font-semibold text-stone-900">{row.title}</p>
                  <div className="flex gap-3">
                    <button className="text-sm font-semibold text-brand-600" onClick={() => { setEditingId(row.id); setImageFile(null); setForm({ title: row.title, description: row.description, image_url: row.image_url, sort_order: row.sort_order || 0, is_published: row.is_published }); }}>Edit</button>
                    <button className="text-sm font-semibold text-red-600" onClick={() => removeItem(row.id)}>Hapus</button>
                  </div>
                </div>
                <p className="mt-3 text-sm text-stone-600">{row.description}</p>
              </div>
            ))}
          </div>
          <PaginationControls page={paginatedRows.page} totalPages={paginatedRows.totalPages} totalItems={paginatedRows.totalItems} label="section" onPageChange={paginatedRows.setPage} />
        </AdminSectionShell>
      </div>
    </div>
  );
}
